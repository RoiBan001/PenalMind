import { apiClient } from '@/lib/api-client';
import type { Usuario } from '@/types/usuario';

export function getUsuarios(): Promise<Usuario[]> {
  return apiClient.get('/usuarios').then((res) => res.data);
}

export function getUsuario(id: string): Promise<Usuario> {
  return apiClient.get(`/usuarios/${id}`).then((res) => res.data);
}

export function linkUsuario(
  personaId: string,
  payload: { username: string; tempPassword: string },
): Promise<Usuario> {
  return apiClient
    .post(`/usuarios/link/${personaId}`, payload)
    .then((res) => res.data);
}

export function resetPasswordUsuario(
  id: string,
  tempPassword: string,
): Promise<void> {
  return apiClient
    .patch(`/usuarios/${id}/reset-password`, { tempPassword })
    .then(() => undefined);
}

export function setEnabledUsuario(
  id: string,
  enabled: boolean,
): Promise<Usuario> {
  return apiClient
    .patch(`/usuarios/${id}/enabled`, { enabled })
    .then((res) => res.data);
}

export function deleteUsuario(id: string): Promise<void> {
  return apiClient.delete(`/usuarios/${id}`).then(() => undefined);
}
