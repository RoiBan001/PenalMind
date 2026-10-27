import { BadRequestException, Injectable } from '@nestjs/common';
import type { AuthenticatedUser } from '../auth/session.types';
import { ExpedientesService } from '../expedientes/expedientes.service';
import { DocumentosService } from '../documentos/documentos.service';
import { JurisprudenciaService } from './jurisprudencia.service';
import { ClaudeService } from './claude.service';
import type { JurisprudenciaConDistancia } from './jurisprudencia.service';

export interface ResultadoAnalisis {
  hechos: string;
  tipificacionPenal: string;
  precedentes: JurisprudenciaConDistancia[];
  informe: string;
}

const CANTIDAD_PRECEDENTES = 5;

@Injectable()
export class AnalisisService {
  constructor(
    private readonly expedientesService: ExpedientesService,
    private readonly documentosService: DocumentosService,
    private readonly jurisprudenciaService: JurisprudenciaService,
    private readonly claudeService: ClaudeService,
  ) {}

  async analizarExpediente(
    expedienteId: string,
    user: AuthenticatedUser,
  ): Promise<ResultadoAnalisis> {
    // assertCanContribute (no solo ver): generar el analisis consume cuota de
    // IA, asi que lo tratamos como una accion de escritura/colaboracion.
    await this.expedientesService.assertCanContribute(expedienteId, user);

    const documentos = await this.documentosService.findAll(expedienteId, user);
    const textos = documentos
      .flatMap((documento) => documento.versiones)
      .map((version) => version.textoExtraido)
      .filter((texto): texto is string => Boolean(texto?.trim()))
      .join('\n\n---\n\n');

    if (!textos.trim()) {
      throw new BadRequestException(
        'Este expediente no tiene documentos con texto extraído todavía. Sube documentos y espera a que termine el OCR antes de generar el análisis.',
      );
    }

    const { hechos, tipificacionPenal } =
      await this.claudeService.extraerHechos(textos);

    const precedentes = await this.jurisprudenciaService.buscarSemantico(
      `${hechos}\n${tipificacionPenal}`,
      CANTIDAD_PRECEDENTES,
    );

    const informe = await this.claudeService.generarInformeComparativo(
      hechos,
      tipificacionPenal,
      precedentes,
    );

    return { hechos, tipificacionPenal, precedentes, informe };
  }
}
