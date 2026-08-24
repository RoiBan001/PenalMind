import { apiClient } from '@/lib/api-client';
import type { ResultadoAnalisis } from '@/types/analisis';

export function analizarExpediente(
  expedienteId: string,
): Promise<ResultadoAnalisis> {
  return apiClient
    .post(`/expedientes/${expedienteId}/analizar`)
    .then((res) => res.data);
}
