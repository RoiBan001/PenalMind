import {
  Injectable,
  InternalServerErrorException,
  Logger,
} from '@nestjs/common';
import { InjectRepository } from '@nestjs/typeorm';
import { Repository } from 'typeorm';
import { VoyageService } from './voyage.service';
import {
  FuenteJurisprudencia,
  Jurisprudencia,
  TipoJurisprudencia,
} from './entities/jurisprudencia.entity';

// Datasets abiertos verificados en datos.gov.co (Socrata / SODA API, sin key).
const CORTE_CONSTITUCIONAL_RESOURCE = 'v2k4-2t8s';
const SUIN_JURISCOL_RESOURCE = 'fiev-nid6';

type RegistroDatosGov = Record<string, unknown>;

export interface ResultadoSincronizacion {
  corteConstitucional: number;
  suinJuriscol: number;
}

@Injectable()
export class IngestaDatosGovService {
  private readonly logger = new Logger(IngestaDatosGovService.name);

  constructor(
    @InjectRepository(Jurisprudencia)
    private readonly jurisprudenciaRepository: Repository<Jurisprudencia>,
    private readonly voyageService: VoyageService,
  ) {}

  async sincronizarTodo(): Promise<ResultadoSincronizacion> {
    // Secuencial (no Promise.all): el tier gratuito de Voyage sin tarjeta
    // asociada tiene un limite de solicitudes por minuto muy estricto;
    // corriendo las dos fuentes en paralelo se duplica la tasa de llamadas
    // y se agota el limite mas rapido todavia.
    const corteConstitucional = await this.sincronizarCorteConstitucional();
    const suinJuriscol = await this.sincronizarSuinJuriscol();
    return { corteConstitucional, suinJuriscol };
  }

  // Reintenta el embedding de registros que quedaron sin el por rate-limit
  // en una sincronizacion previa (no reintenta el fetch/insercion, solo el
  // vector, que es lo que suele fallar).
  async reintentarEmbeddingsFaltantes(): Promise<number> {
    const pendientes: Jurisprudencia[] =
      await this.jurisprudenciaRepository.query(
        `SELECT * FROM jurisprudencias WHERE embedding IS NULL AND (tema IS NOT NULL OR resumen IS NOT NULL OR "textoCompleto" IS NOT NULL)`,
      );
    let reintentadas = 0;
    for (const jurisprudencia of pendientes) {
      await this.guardarConEmbedding(
        {
          tipo: jurisprudencia.tipo,
          corporacion: jurisprudencia.corporacion,
          identificador: jurisprudencia.identificador,
          fecha: jurisprudencia.fecha,
          magistradoPonente: jurisprudencia.magistradoPonente,
          tema: jurisprudencia.tema,
        },
        jurisprudencia.id,
      );
      reintentadas++;
      await this.esperar(300);
    }
    return reintentadas;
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
        .join(' · ');

      await this.guardarConEmbedding({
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

      await this.guardarConEmbedding({
        tipo: TipoJurisprudencia.LEY,
        corporacion: registro.entidad as string | undefined,
        identificador,
        tema: (registro.materia as string | undefined)?.replace(/\|/g, ', '),
      });
      nuevas++;
      await this.esperar(300);
    }
    return nuevas;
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

  private async guardarConEmbedding(
    datos: {
      tipo: TipoJurisprudencia;
      corporacion?: string;
      identificador: string;
      fecha?: string;
      magistradoPonente?: string;
      tema?: string;
    },
    idExistente?: string,
  ): Promise<void> {
    let id = idExistente;
    if (!id) {
      const jurisprudencia = this.jurisprudenciaRepository.create({
        ...datos,
        fuente: FuenteJurisprudencia.DATOS_GOV_CO,
      });
      const guardada = await this.jurisprudenciaRepository.save(jurisprudencia);
      id = guardada.id;
    }

    try {
      const texto = [
        datos.identificador,
        datos.tema,
        datos.magistradoPonente,
        datos.corporacion,
      ]
        .filter(Boolean)
        .join(' - ');
      const [embedding] = await this.voyageService.embed([texto], 'document');
      await this.jurisprudenciaRepository.query(
        `UPDATE jurisprudencias SET embedding = $1 WHERE id = $2`,
        [this.voyageService.toVectorLiteral(embedding), id],
      );
    } catch (error) {
      this.logger.error(
        `No se pudo generar embedding para ${datos.identificador}: ${error}`,
      );
    }
  }
}
