import type { Expediente } from './expediente';

export enum TipoReporte {
  SEGUIMIENTO = 'SEGUIMIENTO',
  PERICIAL = 'PERICIAL',
  AUDIENCIA = 'AUDIENCIA',
  GENERAL = 'GENERAL',
}

export enum EstadoReporte {
  BORRADOR = 'BORRADOR',
  FINALIZADO = 'FINALIZADO',
}

export interface Reporte {
  id: string;
  expedienteId: string;
  expediente?: Expediente;
  titulo: string;
  tipo: TipoReporte;
  contenido: string;
  estado: EstadoReporte;
  creadoPorSub: string;
  creadoPorNombre?: string;
  createdAt: string;
  updatedAt: string;
}
