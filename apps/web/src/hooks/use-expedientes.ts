import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query';
import {
  createExpediente,
  deleteExpediente,
  getExpediente,
  getExpedientes,
  updateExpediente,
  type ExpedientePayload,
} from '@/lib/api/expedientes';

const expedientesKey = (clienteId?: string) =>
  ['expedientes', clienteId ?? 'all'] as const;
const expedienteKey = (id: string) => ['expedientes', 'detalle', id] as const;

export function useExpedientesQuery(clienteId?: string) {
  return useQuery({
    queryKey: expedientesKey(clienteId),
    queryFn: () => getExpedientes(clienteId),
  });
}

export function useExpedienteQuery(id: string) {
  return useQuery({
    queryKey: expedienteKey(id),
    queryFn: () => getExpediente(id),
    enabled: Boolean(id),
  });
}

export function useCreateExpediente() {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: (payload: ExpedientePayload) => createExpediente(payload),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['expedientes'] });
    },
  });
}

export function useUpdateExpediente(id: string) {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: (payload: ExpedientePayload) => updateExpediente(id, payload),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['expedientes'] });
      queryClient.invalidateQueries({ queryKey: expedienteKey(id) });
    },
  });
}

export function useDeleteExpediente() {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: (id: string) => deleteExpediente(id),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['expedientes'] });
    },
  });
}
