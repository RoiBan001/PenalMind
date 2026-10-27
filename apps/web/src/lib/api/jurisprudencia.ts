import { apiClient } from '@/lib/api-client';
import type {
  Jurisprudencia,
  JurisprudenciaCambio,
  JurisprudenciaConDistancia,
} from '@/types/jurisprudencia';
import type { JurisprudenciaFormValues } from '@/schemas/jurisprudencia.schema';

export type JurisprudenciaPayload = Partial<JurisprudenciaFormValues>;

export interface ResultadoSincronizacion {
  corteConstitucional: number;
  suinJuriscol: number;
  casacionPenal: number;
}

export function getJurisprudencias(): Promise<Jurisprudencia[]> {
  return apiClient.get('/jurisprudencia').then((res) => res.data);
}

export function getJurisprudencia(id: string): Promise<Jurisprudencia> {
  return apiClient.get(`/jurisprudencia/${id}`).then((res) => res.data);
}

export function buscarJurisprudencia(
  q: string,
): Promise<JurisprudenciaConDistancia[]> {
  return apiClient
    .get('/jurisprudencia/buscar', { params: { q } })
    .then((res) => res.data);
}

export function createJurisprudencia(
  payload: JurisprudenciaPayload,
  file: File | null,
): Promise<Jurisprudencia> {
  const formData = new FormData();
  for (const [key, value] of Object.entries(payload)) {
    if (value) formData.append(key, value);
  }
  if (file) formData.append('file', file);
  return apiClient
    .post('/jurisprudencia', formData, {
      headers: { 'Content-Type': undefined },
    })
    .then((res) => res.data);
}

export function updateJurisprudencia(
  id: string,
  payload: JurisprudenciaPayload,
): Promise<Jurisprudencia> {
  return apiClient.patch(`/jurisprudencia/${id}`, payload).then((res) => res.data);
}

export function deleteJurisprudencia(id: string): Promise<void> {
  return apiClient.delete(`/jurisprudencia/${id}`).then(() => undefined);
}

export function getHistorialJurisprudencia(
  id: string,
): Promise<JurisprudenciaCambio[]> {
  return apiClient.get(`/jurisprudencia/${id}/historial`).then((res) => res.data);
}

export function getDownloadUrl(id: string): Promise<string> {
  return apiClient
    .get(`/jurisprudencia/${id}/descargar`)
    .then((res) => res.data.url as string);
}

export function sincronizarJurisprudencia(): Promise<ResultadoSincronizacion> {
  return apiClient.post('/jurisprudencia/sincronizar').then((res) => res.data);
}
