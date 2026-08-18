import { z } from 'zod';
import { TipoActuacion } from '@/types/actuacion';

export const actuacionSchema = z.object({
  fecha: z.string().min(1, 'Requerido'),
  tipo: z.enum(TipoActuacion),
  descripcion: z.string().trim().min(1, 'Requerido'),
});

export type ActuacionFormValues = z.infer<typeof actuacionSchema>;

export const actuacionFormDefaults: ActuacionFormValues = {
  fecha: '',
  tipo: TipoActuacion.OTRO,
  descripcion: '',
};
