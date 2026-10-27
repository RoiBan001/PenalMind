import { apiClient } from '@/lib/api-client';
import type { ChatMensaje } from '@/types/chat-mensaje';

export function getHistorialChat(expedienteId: string): Promise<ChatMensaje[]> {
  return apiClient.get(`/expedientes/${expedienteId}/chat`).then((res) => res.data);
}

export function enviarMensajeChat(
  expedienteId: string,
  mensaje: string,
): Promise<ChatMensaje> {
  return apiClient
    .post(`/expedientes/${expedienteId}/chat`, { mensaje })
    .then((res) => res.data);
}
