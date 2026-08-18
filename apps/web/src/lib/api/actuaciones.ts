import { apiClient } from '@/lib/api-client';
import type { Actuacion } from '@/types/actuacion';
import type { ActuacionFormValues } from '@/schemas/actuacion.schema';

export function getActuaciones(expedienteId: string): Promise<Actuacion[]> {
  return apiClient
    .get(`/expedientes/${expedienteId}/actuaciones`)
    .then((res) => res.data);
}

export function createActuacion(
  expedienteId: string,
  payload: ActuacionFormValues,
): Promise<Actuacion> {
  return apiClient
    .post(`/expedientes/${expedienteId}/actuaciones`, payload)
    .then((res) => res.data);
}
