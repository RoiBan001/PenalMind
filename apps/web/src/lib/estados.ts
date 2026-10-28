import type { TonoEtiqueta } from '@penalmind/ui';
import { EstadoCliente } from '@/types/cliente';
import { EstadoExpediente } from '@/types/expediente';
import { EstadoReporte } from '@/types/reporte';
import { EstadoOcr } from '@/types/documento';

// Un unico lugar decide el tono de cada estado, para que "Activo" o
// "Suspendido" se vean igual en todas las pantallas.
export const TONO_ESTADO_EXPEDIENTE: Record<EstadoExpediente, TonoEtiqueta> = {
  [EstadoExpediente.ACTIVO]: 'tinta',
  [EstadoExpediente.SUSPENDIDO]: 'advertencia',
  [EstadoExpediente.CERRADO]: 'exito',
  [EstadoExpediente.ARCHIVADO]: 'neutro',
};

export const TONO_ESTADO_CLIENTE: Record<EstadoCliente, TonoEtiqueta> = {
  [EstadoCliente.ACTIVO]: 'tinta',
  [EstadoCliente.INACTIVO]: 'neutro',
};

export const TONO_ESTADO_REPORTE: Record<EstadoReporte, TonoEtiqueta> = {
  [EstadoReporte.BORRADOR]: 'advertencia',
  [EstadoReporte.FINALIZADO]: 'exito',
};

export const TONO_ESTADO_OCR: Record<EstadoOcr, TonoEtiqueta> = {
  [EstadoOcr.PENDIENTE]: 'neutro',
  [EstadoOcr.PROCESANDO]: 'tinta',
  [EstadoOcr.COMPLETADO]: 'exito',
  [EstadoOcr.SIN_TEXTO]: 'advertencia',
  [EstadoOcr.FALLIDO]: 'error',
};

export function mensajeError(error: unknown, porDefecto: string): string {
  const respuesta = (error as { response?: { data?: { message?: unknown } } })?.response;
  const mensaje = respuesta?.data?.message;
  if (Array.isArray(mensaje)) return mensaje.join('. ');
  return typeof mensaje === 'string' ? mensaje : porDefecto;
}
