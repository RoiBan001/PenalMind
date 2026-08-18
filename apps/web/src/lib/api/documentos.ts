import { apiClient } from '@/lib/api-client';
import type { Documento, DocumentoVersion } from '@/types/documento';

export function getDocumentos(expedienteId: string): Promise<Documento[]> {
  return apiClient
    .get(`/expedientes/${expedienteId}/documentos`)
    .then((res) => res.data);
}

export function getAllDocumentos(): Promise<Documento[]> {
  return apiClient.get('/documentos').then((res) => res.data);
}

export function getDocumento(id: string): Promise<Documento> {
  return apiClient.get(`/documentos/${id}`).then((res) => res.data);
}

export function uploadDocumento(
  expedienteId: string,
  payload: { nombre: string; categoria?: string; file: File },
): Promise<Documento> {
  const formData = new FormData();
  formData.append('nombre', payload.nombre);
  if (payload.categoria) formData.append('categoria', payload.categoria);
  formData.append('file', payload.file);
  return apiClient
    .post(`/expedientes/${expedienteId}/documentos`, formData, {
      headers: { 'Content-Type': undefined },
    })
    .then((res) => res.data);
}

export function uploadNuevaVersion(
  documentoId: string,
  file: File,
): Promise<DocumentoVersion> {
  const formData = new FormData();
  formData.append('file', file);
  return apiClient
    .post(`/documentos/${documentoId}/versiones`, formData, {
      headers: { 'Content-Type': undefined },
    })
    .then((res) => res.data);
}

export function getDownloadUrl(
  documentoId: string,
  versionId: string,
): Promise<string> {
  return apiClient
    .get(`/documentos/${documentoId}/versiones/${versionId}/descargar`)
    .then((res) => res.data.url as string);
}

export function deleteDocumento(id: string): Promise<void> {
  return apiClient.delete(`/documentos/${id}`).then(() => undefined);
}
