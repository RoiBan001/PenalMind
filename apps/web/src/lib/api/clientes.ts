import { apiClient } from '@/lib/api-client';
import type { Cliente } from '@/types/cliente';
import type { ClienteFormValues } from '@/schemas/cliente.schema';

export type ClientePayload = Partial<ClienteFormValues>;

export function getClientes(): Promise<Cliente[]> {
  return apiClient.get('/clientes').then((res) => res.data);
}

export function getCliente(id: string): Promise<Cliente> {
  return apiClient.get(`/clientes/${id}`).then((res) => res.data);
}

export function createCliente(payload: ClientePayload): Promise<Cliente> {
  return apiClient.post('/clientes', payload).then((res) => res.data);
}

export function updateCliente(
  id: string,
  payload: ClientePayload,
): Promise<Cliente> {
  return apiClient.patch(`/clientes/${id}`, payload).then((res) => res.data);
}

export function deleteCliente(id: string): Promise<void> {
  return apiClient.delete(`/clientes/${id}`).then(() => undefined);
}
