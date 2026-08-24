import type { JurisprudenciaConDistancia } from './jurisprudencia';

export interface ResultadoAnalisis {
  hechos: string;
  tipificacionPenal: string;
  precedentes: JurisprudenciaConDistancia[];
  informe: string;
}
