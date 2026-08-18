import { z } from 'zod';
import { EstadoExpediente, EtapaProcesal } from '@/types/expediente';

export const expedienteSchema = z.object({
  clienteId: z.string().uuid('Selecciona un cliente'),
  abogadoResponsableId: z.string().uuid('Selecciona un responsable'),
  numeroRadicado: z.string().trim().max(100),
  delito: z.string().trim().max(255),
  etapaProcesal: z.enum(EtapaProcesal),
  estado: z.enum(EstadoExpediente),
  fechaApertura: z.string(),
  resumen: z.string(),
  compartidosIds: z.array(z.string().uuid()),
});

export type ExpedienteFormValues = z.infer<typeof expedienteSchema>;

export const expedienteFormDefaults: ExpedienteFormValues = {
  clienteId: '',
  abogadoResponsableId: '',
  numeroRadicado: '',
  delito: '',
  etapaProcesal: EtapaProcesal.INDAGACION,
  estado: EstadoExpediente.ACTIVO,
  fechaApertura: '',
  resumen: '',
  compartidosIds: [],
};
