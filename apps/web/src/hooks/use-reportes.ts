import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query';
import {
  createReporte,
  deleteReporte,
  getReporte,
  getReportes,
  updateReporte,
  type ReportePayload,
} from '@/lib/api/reportes';

const reportesKey = (expedienteId?: string) =>
  ['reportes', expedienteId ?? 'all'] as const;
const reporteKey = (id: string) => ['reportes', 'detalle', id] as const;

export function useReportesQuery(expedienteId?: string) {
  return useQuery({
    queryKey: reportesKey(expedienteId),
    queryFn: () => getReportes(expedienteId),
  });
}

export function useReporteQuery(id: string) {
  return useQuery({
    queryKey: reporteKey(id),
    queryFn: () => getReporte(id),
    enabled: Boolean(id),
  });
}

export function useCreateReporte() {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: (payload: ReportePayload) => createReporte(payload),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['reportes'] });
    },
  });
}

export function useUpdateReporte(id: string) {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: (payload: ReportePayload) => updateReporte(id, payload),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['reportes'] });
      queryClient.invalidateQueries({ queryKey: reporteKey(id) });
    },
  });
}

export function useDeleteReporte() {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: (id: string) => deleteReporte(id),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['reportes'] });
    },
  });
}
