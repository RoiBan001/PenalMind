import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query';
import {
  createCliente,
  deleteCliente,
  getCliente,
  getClientes,
  updateCliente,
  type ClientePayload,
} from '@/lib/api/clientes';

const clientesKey = ['clientes'] as const;
const clienteKey = (id: string) => ['clientes', id] as const;

export function useClientesQuery() {
  return useQuery({ queryKey: clientesKey, queryFn: getClientes });
}

export function useClienteQuery(id: string) {
  return useQuery({
    queryKey: clienteKey(id),
    queryFn: () => getCliente(id),
    enabled: Boolean(id),
  });
}

export function useCreateCliente() {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: (payload: ClientePayload) => createCliente(payload),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: clientesKey });
    },
  });
}

export function useUpdateCliente(id: string) {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: (payload: ClientePayload) => updateCliente(id, payload),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: clientesKey });
      queryClient.invalidateQueries({ queryKey: clienteKey(id) });
    },
  });
}

export function useDeleteCliente() {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: (id: string) => deleteCliente(id),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: clientesKey });
    },
  });
}
