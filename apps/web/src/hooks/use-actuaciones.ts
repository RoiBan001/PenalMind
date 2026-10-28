import { useMutation, useQueries, useQuery, useQueryClient } from '@tanstack/react-query';
import { diasHasta } from '@penalmind/ui';
import { createActuacion, getActuaciones } from '@/lib/api/actuaciones';
import type { ActuacionFormValues } from '@/schemas/actuacion.schema';
import { TipoActuacion, type Actuacion } from '@/types/actuacion';

// Mientras no exista un modulo de plazos, el "proximo plazo" de un
// expediente es su audiencia mas cercana a partir de hoy.
export function proximaAudiencia(actuaciones: Actuacion[] | undefined): Actuacion | null {
  return (
    (actuaciones ?? [])
      .filter((a) => a.tipo === TipoActuacion.AUDIENCIA && diasHasta(a.fecha) >= 0)
      .sort((a, b) => a.fecha.localeCompare(b.fecha))[0] ?? null
  );
}

const actuacionesKey = (expedienteId: string) =>
  ['expedientes', expedienteId, 'actuaciones'] as const;

export function useActuacionesQuery(expedienteId: string) {
  return useQuery({
    queryKey: actuacionesKey(expedienteId),
    queryFn: () => getActuaciones(expedienteId),
    enabled: Boolean(expedienteId),
  });
}

/**
 * Proxima audiencia de varios expedientes (listado, Inicio). Una consulta
 * por expediente, compartiendo cache con useActuacionesQuery. Si el numero
 * de expedientes crece, conviene un endpoint de agenda en el API.
 */
export function useProximasAudiencias(expedienteIds: string[]) {
  const consultas = useQueries({
    queries: expedienteIds.map((id) => ({
      queryKey: actuacionesKey(id),
      queryFn: () => getActuaciones(id),
    })),
  });
  const porExpediente = new Map<string, Actuacion | null>();
  expedienteIds.forEach((id, i) => porExpediente.set(id, proximaAudiencia(consultas[i]?.data)));
  return {
    porExpediente,
    cargando: consultas.some((c) => c.isLoading),
  };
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
