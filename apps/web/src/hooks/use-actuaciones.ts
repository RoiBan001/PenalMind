import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query';
import { createActuacion, getActuaciones } from '@/lib/api/actuaciones';
import type { ActuacionFormValues } from '@/schemas/actuacion.schema';

const actuacionesKey = (expedienteId: string) =>
  ['expedientes', expedienteId, 'actuaciones'] as const;

export function useActuacionesQuery(expedienteId: string) {
  return useQuery({
    queryKey: actuacionesKey(expedienteId),
    queryFn: () => getActuaciones(expedienteId),
    enabled: Boolean(expedienteId),
  });
}

export function useCreateActuacion(expedienteId: string) {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: (payload: ActuacionFormValues) =>
      createActuacion(expedienteId, payload),
    onSuccess: () => {
      queryClient.invalidateQueries({
        queryKey: actuacionesKey(expedienteId),
      });
    },
  });
}
