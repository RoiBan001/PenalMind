import { useMutation } from '@tanstack/react-query';
import { analizarExpediente } from '@/lib/api/analisis';

export function useAnalizarExpediente(expedienteId: string) {
  return useMutation({
    mutationFn: () => analizarExpediente(expedienteId),
  });
}
