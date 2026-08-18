import type { Expediente } from './expediente';

export enum EstadoOcr {
  PENDIENTE = 'PENDIENTE',
  PROCESANDO = 'PROCESANDO',
  COMPLETADO = 'COMPLETADO',
  SIN_TEXTO = 'SIN_TEXTO',
  FALLIDO = 'FALLIDO',
}

export interface DocumentoVersion {
  id: string;
  documentoId: string;
  version: number;
  storageKey: string;
  nombreOriginal: string;
  mimeType: string;
  tamanoBytes: number;
  textoExtraido?: string;
  estadoOcr: EstadoOcr;
  subidoPorSub: string;
  subidoPorNombre?: string;
  createdAt: string;
}

export interface Documento {
  id: string;
  expedienteId: string;
  expediente?: Expediente;
  nombre: string;
  categoria?: string;
  creadoPorSub: string;
  creadoPorNombre?: string;
  versiones: DocumentoVersion[];
  createdAt: string;
}
