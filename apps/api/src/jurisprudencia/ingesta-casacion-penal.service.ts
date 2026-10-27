import { Injectable, Logger } from '@nestjs/common';
import { InjectRepository } from '@nestjs/typeorm';
import { Repository } from 'typeorm';
import pdfParse from 'pdf-parse';
import {
  FuenteJurisprudencia,
  Jurisprudencia,
  TipoJurisprudencia,
} from './entities/jurisprudencia.entity';

// La Sala de Casacion Penal de la Corte Suprema NO tiene un dataset abierto
// ni una API (a diferencia de Corte Constitucional/SUIN Juriscol); su unico
// sistema de consulta es un formulario JSF con sesion, poco confiable para
// automatizar. En cambio, la pagina de "Boletines" es HTML plano y estable
// (sin sesion), y cada boletin es un PDF con texto seleccionable que la
// propia Relatoria ya redacta con resumen, hechos y tematica por sentencia:
// no hace falta IA para resumir esta fuente.
const BOLETINES_URL =
  'https://cortesuprema.gov.co/sala-de-casacion-penal-relatoria-boletines/';
const CORPORACION = 'Corte Suprema de Justicia - Sala de Casación Penal';
const CANTIDAD_BOLETINES_A_REVISAR = 3;

const REGEX_ENLACE_BOLETIN =
  /href="([^"]*Bolet[ií]n Jurisprudencial[^"]*\.pdf)"/gi;
const REGEX_IDENTIFICADOR =
  /([A-Z]{2,4}\d+-\d{4})\((\d+)\)\s*de\s*(\d{2})\/(\d{2})\/(\d{4})/g;
const REGEX_PIE_PAGINA =
  /Bogot[áa],?\s*D\.?\s*C\.?,?\s*\d{1,2}\s+de\s+\w+\s+de\s+\d{4}\s+Bolet[íi]n\s*n\.?\s*°?\s*\d+[^\n]*/gi;

interface EntradaBoletin {
  identificador: string;
  fecha: string;
  tema?: string;
  resumen?: string;
  textoCompleto?: string;
  magistradoPonente?: string;
}

@Injectable()
export class IngestaCasacionPenalService {
  private readonly logger = new Logger(IngestaCasacionPenalService.name);

  constructor(
    @InjectRepository(Jurisprudencia)
    private readonly jurisprudenciaRepository: Repository<Jurisprudencia>,
  ) {}

  async sincronizar(): Promise<number> {
    const urls = await this.obtenerUrlsBoletines();
    let nuevas = 0;
    for (const url of urls.slice(0, CANTIDAD_BOLETINES_A_REVISAR)) {
      try {
        nuevas += await this.procesarBoletin(url);
      } catch (error) {
        this.logger.error(`No se pudo procesar el boletín ${url}: ${error}`);
      }
    }
    return nuevas;
  }

  private async obtenerUrlsBoletines(): Promise<string[]> {
    const response = await fetch(BOLETINES_URL);
    if (!response.ok) return [];
    const html = await response.text();
    const encontradas = [...html.matchAll(REGEX_ENLACE_BOLETIN)].map(
      (m) => m[1],
    );
    return [...new Set(encontradas)];
  }

  private async procesarBoletin(url: string): Promise<number> {
    const response = await fetch(url);
    if (!response.ok) return 0;
    const buffer = Buffer.from(await response.arrayBuffer());
    const { text } = await pdfParse(buffer);

    let nuevas = 0;
    for (const entrada of this.dividirEnEntradas(text)) {
      const yaExiste = await this.jurisprudenciaRepository.findOne({
        where: {
          identificador: entrada.identificador,
          fuente: FuenteJurisprudencia.CORTE_SUPREMA_BOLETIN,
        },
      });
      if (yaExiste) continue;

      const jurisprudencia = this.jurisprudenciaRepository.create({
        tipo: TipoJurisprudencia.SENTENCIA_CASACION_PENAL,
        corporacion: CORPORACION,
        identificador: entrada.identificador,
        fecha: entrada.fecha,
        magistradoPonente: entrada.magistradoPonente,
        tema: entrada.tema,
        resumen: entrada.resumen,
        textoCompleto: entrada.textoCompleto,
        fuenteUrl: url,
        fuente: FuenteJurisprudencia.CORTE_SUPREMA_BOLETIN,
      });
      await this.jurisprudenciaRepository.save(jurisprudencia);
      nuevas++;
      await this.esperar(300);
    }
    return nuevas;
  }

  // Cada entrada del boletin trae: un bloque de temas/resumen narrativo,
  // luego la cita "SP456-2026(66518) de 20/05/2026", el magistrado ponente,
  // y despues el detalle (hechos + consideraciones) hasta la proxima cita.
  // No hay un separador explicito entre "fin del detalle de la entrada N" y
  // "inicio del resumen de la entrada N+1" (ambos son bloques de texto con
  // el mismo formato), asi que se usan ventanas acotadas alrededor de cada
  // cita en vez de intentar una segmentacion perfecta: es una aproximacion
  // deliberada, siempre trazable al boletin original via fuenteUrl.
  private dividirEnEntradas(textoOriginal: string): EntradaBoletin[] {
    const texto = textoOriginal.replace(REGEX_PIE_PAGINA, ' ');
    const matches = [...texto.matchAll(REGEX_IDENTIFICADOR)];

    return matches.map((match, i) => {
      const [, identificador, , dia, mes, anio] = match;
      const fecha = `${anio}-${mes}-${dia}`;

      const inicioResumen = Math.max(0, (match.index ?? 0) - 1800);
      const bloqueResumen = texto.slice(inicioResumen, match.index);
      const resumenLimpio = this.limpiarBloque(bloqueResumen);

      const inicioDespues = (match.index ?? 0) + match[0].length;
      const finDespues = matches[i + 1]?.index ?? texto.length;
      const bloqueDespues = texto.slice(
        inicioDespues,
        Math.min(finDespues, inicioDespues + 6000),
      );

      return {
        identificador,
        fecha,
        tema: this.extraerTema(resumenLimpio),
        resumen: resumenLimpio.slice(-1200) || undefined,
        textoCompleto: this.limpiarBloque(bloqueDespues) || undefined,
        magistradoPonente: this.extraerMagistrado(bloqueDespues),
      };
    });
  }

  private limpiarBloque(bloque: string): string {
    return bloque
      .replace(/[ \t]+/g, ' ')
      .replace(/\n{3,}/g, '\n\n')
      .trim();
  }

  // Toma la ultima linea con pinta de encabezado tematico ("MAYUSCULAS -...")
  // antes de la cita: suele ser el rotulo de tema mas cercano a esa entrada.
  private extraerTema(bloqueResumen: string): string | undefined {
    const lineas = bloqueResumen
      .split('\n')
      .map((l) => l.trim())
      .filter(Boolean);
    const candidata = [...lineas]
      .reverse()
      .find((l) => /^[A-ZÁÉÍÓÚÑ][A-ZÁÉÍÓÚÑ ]{5,}-/.test(l));
    return candidata?.slice(0, 250);
  }

  private extraerMagistrado(bloqueDespues: string): string | undefined {
    const match = /Magistrad[oa]\s+Ponente:?\s*\n+\s*([^\n]+)/i.exec(
      bloqueDespues,
    );
    return match?.[1]?.trim();
  }

  private esperar(ms: number): Promise<void> {
    return new Promise((resolve) => setTimeout(resolve, ms));
  }
}
