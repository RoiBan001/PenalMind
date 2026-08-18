import type { Cliente } from './cliente';
import type { Persona } from './persona';

export enum EtapaProcesal {
  INDAGACION = 'INDAGACION',
  IMPUTACION = 'IMPUTACION',
  INVESTIGACION = 'INVESTIGACION',
  ACUSACION = 'ACUSACION',
  AUDIENCIA_PREPARATORIA = 'AUDIENCIA_PREPARATORIA',
  JUICIO_ORAL = 'JUICIO_ORAL',
  SENTENCIA = 'SENTENCIA',
  APELACION = 'APELACION',
  CASACION = 'CASACION',
  EJECUCION_PENAS = 'EJECUCION_PENAS',
  PRECLUSION = 'PRECLUSION',
  PRINCIPIO_OPORTUNIDAD = 'PRINCIPIO_OPORTUNIDAD',
  PREACUERDO = 'PREACUERDO',
  ARCHIVO_FISCALIA = 'ARCHIVO_FISCALIA',
}

export enum EstadoExpediente {
  ACTIVO = 'ACTIVO',
  SUSPENDIDO = 'SUSPENDIDO',
  CERRADO = 'CERRADO',
  ARCHIVADO = 'ARCHIVADO',
}

export interface Expediente {
  id: string;
  clienteId: string;
  cliente?: Cliente;
  numeroRadicado?: string;
  delito?: string;
  etapaProcesal: EtapaProcesal;
  estado: EstadoExpediente;
  abogadoResponsableId?: string;
  abogadoResponsable?: Persona;
  compartidos: Persona[];
  fechaApertura?: string;
  resumen?: string;
  creadoPorSub: string;
  creadoPorNombre?: string;
  createdAt: string;
  updatedAt: string;
}
