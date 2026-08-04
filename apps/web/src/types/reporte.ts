import type { Cliente } from './cliente';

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
  clienteId: string;
  cliente?: Cliente;
  titulo: string;
  tipo: TipoReporte;
  contenido: string;
  estado: EstadoReporte;
  creadoPorSub: string;
  creadoPorNombre?: string;
  createdAt: string;
  updatedAt: string;
}
