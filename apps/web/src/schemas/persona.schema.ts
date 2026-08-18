import { z } from 'zod';
import { Role } from '@/types/role';

export const personaSchema = z.object({
  nombre: z.string().trim().min(1, 'Requerido').max(120),
  apellido: z.string().trim().min(1, 'Requerido').max(120),
  correo: z.string().trim().email('Email inválido').max(150),
  telefono: z.string().trim().max(30),
  rol: z.enum(Role),
});

export type PersonaFormValues = z.infer<typeof personaSchema>;

export const personaFormDefaults: PersonaFormValues = {
  nombre: '',
  apellido: '',
  correo: '',
  telefono: '',
  rol: Role.ASISTENTE,
};
