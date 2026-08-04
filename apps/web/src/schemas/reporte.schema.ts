import { z } from 'zod';
import { EstadoReporte, TipoReporte } from '@/types/reporte';

export const reporteSchema = z.object({
  clienteId: z.string().uuid('Selecciona un cliente'),
  titulo: z.string().trim().min(1, 'Requerido').max(200),
  tipo: z.enum(TipoReporte),
  contenido: z.string().trim().min(1, 'Requerido'),
  estado: z.enum(EstadoReporte),
});

export type ReporteFormValues = z.infer<typeof reporteSchema>;

export const reporteFormDefaults: Omit<ReporteFormValues, 'clienteId'> & {
  clienteId: string;
} = {
  clienteId: '',
  titulo: '',
  tipo: TipoReporte.GENERAL,
  contenido: '',
  estado: EstadoReporte.BORRADOR,
};
