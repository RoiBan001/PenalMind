import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query';
import { enviarMensajeChat, getHistorialChat } from '@/lib/api/chat';

const chatKey = (expedienteId: string) => ['chat', expedienteId] as const;

export function useChatHistorialQuery(expedienteId: string) {
  return useQuery({
    queryKey: chatKey(expedienteId),
    queryFn: () => getHistorialChat(expedienteId),
    enabled: Boolean(expedienteId),
  });
}

export function useEnviarMensajeChat(expedienteId: string) {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: (mensaje: string) => enviarMensajeChat(expedienteId, mensaje),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: chatKey(expedienteId) });
    },
  });
}
