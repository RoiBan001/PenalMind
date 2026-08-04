import { EstadoCliente, TipoDocumento } from './cliente';
import { EstadoReporte, TipoReporte } from './reporte';

export const TIPO_DOCUMENTO_LABELS: Record<TipoDocumento, string> = {
  [TipoDocumento.CC]: 'Cédula de ciudadanía',
  [TipoDocumento.CE]: 'Cédula de extranjería',
  [TipoDocumento.TI]: 'Tarjeta de identidad',
  [TipoDocumento.PPT]: 'Permiso por protección temporal',
  [TipoDocumento.NIT]: 'NIT',
};

export const ESTADO_CLIENTE_LABELS: Record<EstadoCliente, string> = {
  [EstadoCliente.ACTIVO]: 'Activo',
  [EstadoCliente.INACTIVO]: 'Inactivo',
};

export const TIPO_REPORTE_LABELS: Record<TipoReporte, string> = {
  [TipoReporte.SEGUIMIENTO]: 'Seguimiento',
  [TipoReporte.PERICIAL]: 'Pericial',
  [TipoReporte.AUDIENCIA]: 'Audiencia',
  [TipoReporte.GENERAL]: 'General',
};

export const ESTADO_REPORTE_LABELS: Record<EstadoReporte, string> = {
  [EstadoReporte.BORRADOR]: 'Borrador',
  [EstadoReporte.FINALIZADO]: 'Finalizado',
};
