import {
  Injectable,
  InternalServerErrorException,
  Logger,
} from '@nestjs/common';
import { InjectRepository } from '@nestjs/typeorm';
import { In, IsNull, Repository } from 'typeorm';
import { ClaudeService } from './claude.service';
import {
  FuenteJurisprudencia,
  Jurisprudencia,
  TipoJurisprudencia,
} from './entities/jurisprudencia.entity';
import { JurisprudenciaCambio } from './entities/jurisprudencia-cambio.entity';

// Datasets abiertos verificados en datos.gov.co (Socrata / SODA API, sin key).
const CORTE_CONSTITUCIONAL_RESOURCE = 'v2k4-2t8s';
const SUIN_JURISCOL_RESOURCE = 'fiev-nid6';

type RegistroDatosGov = Record<string, unknown>;

export interface ResultadoSincronizacion {
  corteConstitucional: number;
  suinJuriscol: number;
}

export interface ResultadoMantenimiento {
  vigenciasActualizadas: number;
  sentenciasEnriquecidas: number;
}

@Injectable()
export class IngestaDatosGovService {
  private readonly logger = new Logger(IngestaDatosGovService.name);

  constructor(
    @InjectRepository(Jurisprudencia)
    private readonly jurisprudenciaRepository: Repository<Jurisprudencia>,
    @InjectRepository(JurisprudenciaCambio)
    private readonly cambiosRepository: Repository<JurisprudenciaCambio>,
    private readonly claudeService: ClaudeService,
  ) {}

  async sincronizarTodo(): Promise<ResultadoSincronizacion> {
    // Secuencial (no Promise.all) para no saturar datos.gov.co.
    const corteConstitucional = await this.sincronizarCorteConstitucional();
    const suinJuriscol = await this.sincronizarSuinJuriscol();
    return { corteConstitucional, suinJuriscol };
  }

  // Segunda mitad del job periodico (ver JurisprudenciaSchedulerService):
  // revisa si algo que YA esta cargado cambio (vigencia de una ley) y
  // completa automaticamente sentencias de Corte Constitucional que quedaron
  // sin texto/resumen. Acotado por "limitePorTarea" para no disparar
  // demasiadas llamadas a datos.gov.co/Claude en una sola corrida.
  async revisarCambiosYEnriquecer(
    limitePorTarea = 30,
  ): Promise<ResultadoMantenimiento> {
    const vigenciasActualizadas =
      await this.revisarCambiosVigencia(limitePorTarea);
    const sentenciasEnriquecidas =
      await this.enriquecerCorteConstitucional(limitePorTarea);
    return { vigenciasActualizadas, sentenciasEnriquecidas };
  }

  private esperar(ms: number): Promise<void> {
    return new Promise((resolve) => setTimeout(resolve, ms));
  }

  private async sincronizarCorteConstitucional(): Promise<number> {
    const params = new URLSearchParams({
      $limit: '200',
      $order: 'fecha_sentencia DESC',
    });
    const registros = await this.fetchJson(
      `https://www.datos.gov.co/resource/${CORTE_CONSTITUCIONAL_RESOURCE}.json?${params.toString()}`,
    );

    let nuevas = 0;
    for (const registro of registros) {
      const identificador = registro.sentencia as string | undefined;
      if (!identificador) continue;

      const yaExiste = await this.jurisprudenciaRepository.findOne({
        where: { identificador, fuente: FuenteJurisprudencia.DATOS_GOV_CO },
      });
      if (yaExiste) continue;

      const tema = [registro.proceso, registro.sala]
        .filter(Boolean)
        .join(' Â· ');

      await this.guardar({
        tipo: TipoJurisprudencia.SENTENCIA_CONSTITUCIONAL,
        corporacion: 'Corte Constitucional',
        identificador,
        fecha: (registro.fecha_sentencia as string | undefined)?.slice(0, 10),
        magistradoPonente: registro.magistrado_a as string | undefined,
        tema: tema || undefined,
      });
      nuevas++;
      await this.esperar(300);
    }
    return nuevas;
  }

  private async sincronizarSuinJuriscol(): Promise<number> {
    const params = new URLSearchParams({
      $limit: '200',
      $where: "materia like '%Penal%' AND vigencia='Vigente'",
    });
    const registros = await this.fetchJson(
      `https://www.datos.gov.co/resource/${SUIN_JURISCOL_RESOURCE}.json?${params.toString()}`,
    );

    let nuevas = 0;
    for (const registro of registros) {
      const tipo = registro.tipo as string | undefined;
      const numero = registro.n_mero as string | undefined;
      const anio = registro.a_o as string | undefined;
      if (!tipo || !numero || !anio) continue;

      const identificador = `${tipo} ${numero} de ${anio}`;
      const yaExiste = await this.jurisprudenciaRepository.findOne({
        where: { identificador, fuente: FuenteJurisprudencia.DATOS_GOV_CO },
      });
      if (yaExiste) continue;

      await this.guardar({
        tipo: TipoJurisprudencia.LEY,
        corporacion: registro.entidad as string | undefined,
        identificador,
        tema: (registro.materia as string | undefined)?.replace(/\|/g, ', '),
        vigencia: registro.vigencia as string | undefined,
      });
      nuevas++;
      await this.esperar(300);
    }
    return nuevas;
  }

  // Vuelve a consultar, una por una, las leyes/decretos ya cargados (los que
  // llevan mas tiempo sin revisarse primero) para ver si su "vigencia"
  // cambio desde la ultima sincronizacion (p. ej. una ley que fue derogada).
  // El sincronizarSuinJuriscol() de arriba NO detecta esto: solo trae leyes
  // vigentes nuevas, nunca revisa las que ya estan.
  private async revisarCambiosVigencia(limite: number): Promise<number> {
    const existentes = await this.jurisprudenciaRepository.find({
      where: {
        fuente: FuenteJurisprudencia.DATOS_GOV_CO,
        tipo: In([TipoJurisprudencia.LEY, TipoJurisprudencia.DECRETO]),
      },
      take: limite,
      order: { updatedAt: 'ASC' },
    });

    let cambios = 0;
    for (const jurisprudencia of existentes) {
      const [tipo, numero, anio] = this.parsearIdentificadorLey(
        jurisprudencia.identificador,
      );
      if (!tipo || !numero || !anio) continue;

      try {
        const params = new URLSearchParams({
          $where: `tipo='${tipo}' AND n_mero='${numero}' AND a_o='${anio}'`,
          $limit: '1',
        });
        const registros = await this.fetchJson(
          `https://www.datos.gov.co/resource/${SUIN_JURISCOL_RESOURCE}.json?${params.toString()}`,
        );
        const actual = registros[0]?.vigencia as string | undefined;

        if (actual && actual !== jurisprudencia.vigencia) {
          const anterior = jurisprudencia.vigencia ?? 'sin dato';
          jurisprudencia.vigencia = actual;
          await this.jurisprudenciaRepository.save(jurisprudencia);
          await this.registrarCambio(
            jurisprudencia.id,
            `La vigencia cambiÃ³ de "${anterior}" a "${actual}".`,
          );
          cambios++;
        } else {
          // Toca updatedAt aunque no haya cambio, para que la proxima
          // corrida revise otros registros primero (orden ASC por updatedAt).
          await this.jurisprudenciaRepository.save(jurisprudencia);
        }
      } catch (error) {
        this.logger.error(
          `No se pudo revisar vigencia de ${jurisprudencia.identificador}: ${error}`,
        );
      }
      await this.esperar(300);
    }
    return cambios;
  }

  // "LEY 273 de 1996" -> ["LEY", "273", "1996"]. "ACTO LEGISLATIVO 1 de 1910"
  // -> ["ACTO LEGISLATIVO", "1", "1910"] (el tipo puede tener varias palabras).
  private parsearIdentificadorLey(
    identificador: string,
  ): [string?, string?, string?] {
    const match = /^(.+)\s+(\S+)\s+de\s+(\d{4})$/i.exec(identificador);
    if (!match) return [];
    return [match[1], match[2], match[3]];
  }

  // Completa fuenteUrl/textoCompleto/resumen de sentencias de Corte
  // Constitucional que quedaron como "stub" solo con metadata (el dataset de
  // datos.gov.co no trae esos campos, ver conversacion de diseÃ±o). La URL de
  // la relatoria oficial es deducible del propio identificador de la
  // sentencia, verificado contra casos reales de 1992, 2006 y 2026.
  private async enriquecerCorteConstitucional(limite: number): Promise<number> {
    const pendientes = await this.jurisprudenciaRepository.find({
      where: {
        tipo: TipoJurisprudencia.SENTENCIA_CONSTITUCIONAL,
        fuente: FuenteJurisprudencia.DATOS_GOV_CO,
        textoCompleto: IsNull(),
      },
      take: limite,
      order: { createdAt: 'ASC' },
    });

    let enriquecidas = 0;
    for (const jurisprudencia of pendientes) {
      const url =
        jurisprudencia.fuenteUrl ??
        this.construirUrlRelatoria(
          jurisprudencia.identificador,
          jurisprudencia.fecha,
        );
      if (!url) continue;

      try {
        const texto = await this.fetchTextoRelatoria(url);
        // Sentencia aun no publicada en la relatoria (solo trae el
        // encabezado): se reintenta en una proxima corrida, no es un error.
        if (!texto) continue;

        const resumen = await this.claudeService.resumirSentencia(texto);

        jurisprudencia.fuenteUrl = url;
        jurisprudencia.textoCompleto = texto;
        jurisprudencia.resumen = resumen;
        await this.jurisprudenciaRepository.save(jurisprudencia);
        await this.registrarCambio(
          jurisprudencia.id,
          'Se completaron automÃ¡ticamente el texto y el resumen a partir de la relatorÃ­a oficial.',
        );
        enriquecidas++;
      } catch (error) {
        this.logger.error(
          `No se pudo enriquecer ${jurisprudencia.identificador}: ${error}`,
        );
      }
      await this.esperar(300);
    }
    return enriquecidas;
  }

  // "T-012/92", "C-355/06", "SU-096/23" -> URL de relatoria oficial.
  private construirUrlRelatoria(
    sentencia: string,
    fecha?: string,
  ): string | null {
    const match = /^([A-Z]+)-(\d+)\/(\d{2})$/.exec(sentencia);
    if (!match) return null;
    const [, tipo, numero, anio2] = match;
    const anio4 = fecha
      ? fecha.slice(0, 4)
      : Number(anio2) >= 50
        ? `19${anio2}`
        : `20${anio2}`;
    return `https://www.corteconstitucional.gov.co/relatoria/${anio4}/${tipo}-${numero}-${anio2}.htm`;
  }

  // La relatoria de la Corte Constitucional declara windows-1252 (HTML
  // exportado de Word); decodificar como UTF-8 a secas corrompe tildes/Ã±.
  private async fetchTextoRelatoria(url: string): Promise<string | null> {
    const response = await fetch(url);
    if (!response.ok) return null;

    const buffer = Buffer.from(await response.arrayBuffer());
    const encabezado = buffer.subarray(0, 4096).toString('latin1');
    const charset = /charset=([a-zA-Z0-9-]+)/i.exec(encabezado)?.[1] ?? 'utf-8';

    let html: string;
    try {
      html = new TextDecoder(charset).decode(buffer);
    } catch {
      html = new TextDecoder('utf-8').decode(buffer);
    }

    const texto = this.htmlATexto(html);
    // Una pagina "todavia no publicada" solo trae el encabezado del sitio.
    return texto.length > 200 ? texto : null;
  }

  private htmlATexto(html: string): string {
    const sinScripts = html
      .replace(/<script[\s\S]*?<\/script>/gi, ' ')
      .replace(/<style[\s\S]*?<\/style>/gi, ' ');
    const sinTags = sinScripts.replace(/<[^>]+>/g, '\n');
    return sinTags
      .replace(/&nbsp;/gi, ' ')
      .replace(/&amp;/gi, '&')
      .replace(/&lt;/gi, '<')
      .replace(/&gt;/gi, '>')
      .replace(/&quot;/gi, '"')
      .replace(/&#(\d+);/g, (_, codigo: string) =>
        String.fromCharCode(Number(codigo)),
      )
      .replace(/&#x([0-9a-f]+);/gi, (_, codigo: string) =>
        String.fromCharCode(parseInt(codigo, 16)),
      )
      .replace(/[ \t]+/g, ' ')
      .replace(/\n{3,}/g, '\n\n')
      .trim();
  }

  private async registrarCambio(
    jurisprudenciaId: string,
    descripcion: string,
  ): Promise<void> {
    await this.cambiosRepository.save(
      this.cambiosRepository.create({ jurisprudenciaId, descripcion }),
    );
  }

  private async fetchJson(url: string): Promise<RegistroDatosGov[]> {
    const response = await fetch(url);
    if (!response.ok) {
      throw new InternalServerErrorException(
        `No se pudo consultar datos.gov.co (HTTP ${response.status})`,
      );
    }
    return response.json() as Promise<RegistroDatosGov[]>;
  }

  // El indice de busqueda (columna "busqueda") lo calcula Postgres solo a
  // partir de las columnas de texto, no hace falta nada mas al guardar.
  private async guardar(datos: {
    tipo: TipoJurisprudencia;
    corporacion?: string;
    identificador: string;
    fecha?: string;
    magistradoPonente?: string;
    tema?: string;
    vigencia?: string;
  }): Promise<void> {
    await this.jurisprudenciaRepository.save(
      this.jurisprudenciaRepository.create({
        ...datos,
        fuente: FuenteJurisprudencia.DATOS_GOV_CO,
      }),
    );
  }
}
