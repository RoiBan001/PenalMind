import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query';
import {
  buscarJurisprudencia,
  createJurisprudencia,
  deleteJurisprudencia,
  getHistorialJurisprudencia,
  getJurisprudencia,
  getJurisprudencias,
  sincronizarJurisprudencia,
  updateJurisprudencia,
  type JurisprudenciaPayload,
} from '@/lib/api/jurisprudencia';

const jurisprudenciasKey = ['jurisprudencia'] as const;
const jurisprudenciaKey = (id: string) => ['jurisprudencia', id] as const;
const historialKey = (id: string) => ['jurisprudencia', id, 'historial'] as const;

export function useHistorialJurisprudenciaQuery(id: string) {
  return useQuery({
    queryKey: historialKey(id),
    queryFn: () => getHistorialJurisprudencia(id),
    enabled: Boolean(id),
  });
}

export function useJurisprudenciasQuery(query: string) {
  return useQuery({
    queryKey: query ? ['jurisprudencia', 'buscar', query] : jurisprudenciasKey,
    queryFn: () => (query ? buscarJurisprudencia(query) : getJurisprudencias()),
  });
}

export function useJurisprudenciaQuery(id: string) {
  return useQuery({
    queryKey: jurisprudenciaKey(id),
    queryFn: () => getJurisprudencia(id),
    enabled: Boolean(id),
  });
}

export function useCreateJurisprudencia() {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: ({
      payload,
      file,
    }: {
      payload: JurisprudenciaPayload;
      file: File | null;
    }) => createJurisprudencia(payload, file),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: jurisprudenciasKey });
    },
  });
}

export function useUpdateJurisprudencia(id: string) {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: (payload: JurisprudenciaPayload) => updateJurisprudencia(id, payload),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: jurisprudenciasKey });
      queryClient.invalidateQueries({ queryKey: jurisprudenciaKey(id) });
    },
  });
}

export function useDeleteJurisprudencia() {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: (id: string) => deleteJurisprudencia(id),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: jurisprudenciasKey });
    },
  });
}

export function useSincronizarJurisprudencia() {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: sincronizarJurisprudencia,
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: jurisprudenciasKey });
    },
  });
}
