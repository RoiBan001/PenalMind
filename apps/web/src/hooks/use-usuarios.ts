import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query';
import {
  deleteUsuario,
  getUsuario,
  getUsuarios,
  linkUsuario,
  resetPasswordUsuario,
  setEnabledUsuario,
} from '@/lib/api/usuarios';

const usuariosKey = ['usuarios'] as const;
const usuarioKey = (id: string) => ['usuarios', id] as const;
const personasKey = ['personas'] as const;

export function useUsuariosQuery() {
  return useQuery({ queryKey: usuariosKey, queryFn: getUsuarios });
}

export function useUsuarioQuery(id: string) {
  return useQuery({
    queryKey: usuarioKey(id),
    queryFn: () => getUsuario(id),
    enabled: Boolean(id),
  });
}

export function useLinkUsuario(personaId: string) {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: (payload: { username: string; tempPassword: string }) =>
      linkUsuario(personaId, payload),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: usuariosKey });
      queryClient.invalidateQueries({ queryKey: personasKey });
    },
  });
}

export function useResetPasswordUsuario(id: string) {
  return useMutation({
    mutationFn: (tempPassword: string) => resetPasswordUsuario(id, tempPassword),
  });
}

export function useSetEnabledUsuario(id: string) {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: (enabled: boolean) => setEnabledUsuario(id, enabled),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: usuariosKey });
      queryClient.invalidateQueries({ queryKey: usuarioKey(id) });
    },
  });
}

export function useDeleteUsuario() {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: (id: string) => deleteUsuario(id),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: usuariosKey });
      queryClient.invalidateQueries({ queryKey: personasKey });
    },
  });
}
