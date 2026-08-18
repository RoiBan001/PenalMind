import { apiClient } from '@/lib/api-client';
import type { Expediente } from '@/types/expediente';
import type { ExpedienteFormValues } from '@/schemas/expediente.schema';

export type ExpedientePayload = Partial<ExpedienteFormValues>;

export function getExpedientes(clienteId?: string): Promise<Expediente[]> {
  return apiClient
    .get('/expedientes', { params: clienteId ? { clienteId } : undefined })
    .then((res) => res.data);
}

export function getExpediente(id: string): Promise<Expediente> {
  return apiClient.get(`/expedientes/${id}`).then((res) => res.data);
}

export function createExpediente(
  payload: ExpedientePayload,
): Promise<Expediente> {
  return apiClient.post('/expedientes', payload).then((res) => res.data);
}

export function updateExpediente(
  id: string,
  payload: ExpedientePayload,
): Promise<Expediente> {
  return apiClient
    .patch(`/expedientes/${id}`, payload)
    .then((res) => res.data);
}

export function deleteExpediente(id: string): Promise<void> {
  return apiClient.delete(`/expedientes/${id}`).then(() => undefined);
}
