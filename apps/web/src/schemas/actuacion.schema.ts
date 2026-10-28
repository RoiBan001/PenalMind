import { z } from 'zod';
import { TipoActuacion } from '@/types/actuacion';

export const actuacionSchema = z.object({
  fecha: z.string().min(1, 'Elige la fecha de la actuación.'),
  tipo: z.enum(TipoActuacion),
  descripcion: z.string().trim().min(1, 'Describe qué ocurrió en la actuación.'),
});

export type ActuacionFormValues = z.infer<typeof actuacionSchema>;

export const actuacionFormDefaults: ActuacionFormValues = {
  fecha: '',
  tipo: TipoActuacion.OTRO,
  descripcion: '',
};
