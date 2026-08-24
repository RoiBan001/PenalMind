export enum TipoJurisprudencia {
  SENTENCIA_CASACION_PENAL = 'SENTENCIA_CASACION_PENAL',
  SENTENCIA_CONSTITUCIONAL = 'SENTENCIA_CONSTITUCIONAL',
  SENTENCIA_TRIBUNAL = 'SENTENCIA_TRIBUNAL',
  LEY = 'LEY',
  DECRETO = 'DECRETO',
  OTRO = 'OTRO',
}

export enum FuenteJurisprudencia {
  MANUAL = 'MANUAL',
  DATOS_GOV_CO = 'DATOS_GOV_CO',
}

export interface Jurisprudencia {
  id: string;
  tipo: TipoJurisprudencia;
  corporacion?: string;
  identificador: string;
  fecha?: string;
  magistradoPonente?: string;
  tema?: string;
  resumen?: string;
  textoCompleto?: string;
  fuenteUrl?: string;
  storageKey?: string;
  fuente: FuenteJurisprudencia;
  creadoPorSub?: string;
  creadoPorNombre?: string;
  createdAt: string;
  updatedAt: string;
}

export interface JurisprudenciaConDistancia extends Jurisprudencia {
  distancia: number;
}
