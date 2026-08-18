export enum TipoActuacion {
  AUDIENCIA = 'AUDIENCIA',
  MEMORIAL = 'MEMORIAL',
  NOTIFICACION = 'NOTIFICACION',
  DECISION = 'DECISION',
  CAMBIO_ETAPA = 'CAMBIO_ETAPA',
  OTRO = 'OTRO',
}

export interface Actuacion {
  id: string;
  expedienteId: string;
  fecha: string;
  tipo: TipoActuacion;
  descripcion: string;
  creadoPorSub: string;
  creadoPorNombre?: string;
  createdAt: string;
}
