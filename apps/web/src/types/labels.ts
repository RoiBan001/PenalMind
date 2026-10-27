import { EstadoCliente, TipoDocumento } from './cliente';
import { EstadoReporte, TipoReporte } from './reporte';
import { EstadoExpediente, EtapaProcesal } from './expediente';
import { TipoActuacion } from './actuacion';
import { EstadoOcr } from './documento';
import { FuenteJurisprudencia, TipoJurisprudencia } from './jurisprudencia';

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

export const ETAPA_PROCESAL_LABELS: Record<EtapaProcesal, string> = {
  [EtapaProcesal.INDAGACION]: 'Indagación',
  [EtapaProcesal.IMPUTACION]: 'Imputación',
  [EtapaProcesal.INVESTIGACION]: 'Investigación',
  [EtapaProcesal.ACUSACION]: 'Acusación',
  [EtapaProcesal.AUDIENCIA_PREPARATORIA]: 'Audiencia preparatoria',
  [EtapaProcesal.JUICIO_ORAL]: 'Juicio oral',
  [EtapaProcesal.SENTENCIA]: 'Sentencia',
  [EtapaProcesal.APELACION]: 'Apelación',
  [EtapaProcesal.CASACION]: 'Casación',
  [EtapaProcesal.EJECUCION_PENAS]: 'Ejecución de penas',
  [EtapaProcesal.PRECLUSION]: 'Preclusión',
  [EtapaProcesal.PRINCIPIO_OPORTUNIDAD]: 'Principio de oportunidad',
  [EtapaProcesal.PREACUERDO]: 'Preacuerdo',
  [EtapaProcesal.ARCHIVO_FISCALIA]: 'Archivo en fiscalía',
};

export const ESTADO_EXPEDIENTE_LABELS: Record<EstadoExpediente, string> = {
  [EstadoExpediente.ACTIVO]: 'Activo',
  [EstadoExpediente.SUSPENDIDO]: 'Suspendido',
  [EstadoExpediente.CERRADO]: 'Cerrado',
  [EstadoExpediente.ARCHIVADO]: 'Archivado',
};

export const TIPO_ACTUACION_LABELS: Record<TipoActuacion, string> = {
  [TipoActuacion.AUDIENCIA]: 'Audiencia',
  [TipoActuacion.MEMORIAL]: 'Memorial',
  [TipoActuacion.NOTIFICACION]: 'Notificación',
  [TipoActuacion.DECISION]: 'Decisión',
  [TipoActuacion.CAMBIO_ETAPA]: 'Cambio de etapa',
  [TipoActuacion.OTRO]: 'Otro',
};

export const ESTADO_OCR_LABELS: Record<EstadoOcr, string> = {
  [EstadoOcr.PENDIENTE]: 'Pendiente',
  [EstadoOcr.PROCESANDO]: 'Extrayendo texto...',
  [EstadoOcr.COMPLETADO]: 'Texto extraído',
  [EstadoOcr.SIN_TEXTO]: 'Sin texto (escaneado)',
  [EstadoOcr.FALLIDO]: 'Falló la extracción',
};

export const TIPO_JURISPRUDENCIA_LABELS: Record<TipoJurisprudencia, string> = {
  [TipoJurisprudencia.SENTENCIA_CASACION_PENAL]: 'Sentencia de casación penal',
  [TipoJurisprudencia.SENTENCIA_CONSTITUCIONAL]: 'Sentencia constitucional',
  [TipoJurisprudencia.SENTENCIA_TRIBUNAL]: 'Sentencia de tribunal',
  [TipoJurisprudencia.LEY]: 'Ley',
  [TipoJurisprudencia.DECRETO]: 'Decreto',
  [TipoJurisprudencia.OTRO]: 'Otro',
};

export const FUENTE_JURISPRUDENCIA_LABELS: Record<FuenteJurisprudencia, string> = {
  [FuenteJurisprudencia.MANUAL]: 'Manual',
  [FuenteJurisprudencia.DATOS_GOV_CO]: 'datos.gov.co',
  [FuenteJurisprudencia.CORTE_SUPREMA_BOLETIN]: 'Boletín Corte Suprema',
};
