import { apiClient } from '@/lib/api-client';
import type { Reporte } from '@/types/reporte';
import type { ReporteFormValues } from '@/schemas/reporte.schema';

export type ReportePayload = Partial<ReporteFormValues>;

export function getReportes(expedienteId?: string): Promise<Reporte[]> {
  return apiClient
    .get('/reportes', { params: expedienteId ? { expedienteId } : undefined })
    .then((res) => res.data);
}

export function getReporte(id: string): Promise<Reporte> {
  return apiClient.get(`/reportes/${id}`).then((res) => res.data);
}

export function createReporte(payload: ReportePayload): Promise<Reporte> {
  return apiClient.post('/reportes', payload).then((res) => res.data);
}

export function updateReporte(
  id: string,
  payload: ReportePayload,
): Promise<Reporte> {
  return apiClient.patch(`/reportes/${id}`, payload).then((res) => res.data);
}

export function deleteReporte(id: string): Promise<void> {
  return apiClient.delete(`/reportes/${id}`).then(() => undefined);
}
