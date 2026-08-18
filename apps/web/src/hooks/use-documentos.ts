import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query';
import {
  deleteDocumento,
  getAllDocumentos,
  getDocumento,
  getDocumentos,
  uploadDocumento,
  uploadNuevaVersion,
} from '@/lib/api/documentos';

const documentosKey = (expedienteId: string) =>
  ['expedientes', expedienteId, 'documentos'] as const;
const documentoKey = (id: string) => ['documentos', id] as const;

export function useDocumentosQuery(expedienteId: string) {
  return useQuery({
    queryKey: documentosKey(expedienteId),
    queryFn: () => getDocumentos(expedienteId),
    enabled: Boolean(expedienteId),
  });
}

export function useAllDocumentosQuery() {
  return useQuery({ queryKey: ['documentos', 'all'], queryFn: getAllDocumentos });
}

export function useDocumentoQuery(id: string) {
  return useQuery({
    queryKey: documentoKey(id),
    queryFn: () => getDocumento(id),
    enabled: Boolean(id),
    // El OCR corre en segundo plano; refrescamos cada 4s mientras haya una
    // version en estado PENDIENTE/PROCESANDO para reflejar el resultado.
    refetchInterval: (query) => {
      const documento = query.state.data;
      const enProceso = documento?.versiones.some(
        (v) => v.estadoOcr === 'PENDIENTE' || v.estadoOcr === 'PROCESANDO',
      );
      return enProceso ? 4000 : false;
    },
  });
}

export function useUploadDocumento(expedienteId: string) {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: (payload: { nombre: string; categoria?: string; file: File }) =>
      uploadDocumento(expedienteId, payload),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: documentosKey(expedienteId) });
    },
  });
}

export function useUploadNuevaVersion(documentoId: string, expedienteId: string) {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: (file: File) => uploadNuevaVersion(documentoId, file),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: documentoKey(documentoId) });
      queryClient.invalidateQueries({ queryKey: documentosKey(expedienteId) });
    },
  });
}

export function useDeleteDocumento(expedienteId: string) {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: (id: string) => deleteDocumento(id),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: documentosKey(expedienteId) });
    },
  });
}
