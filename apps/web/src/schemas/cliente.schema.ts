import { z } from 'zod';
import { EstadoCliente, TipoDocumento } from '@/types/cliente';

export const clienteSchema = z.object({
  tipoDocumento: z.enum(TipoDocumento),
  numeroDocumento: z.string().trim().min(1, 'Escribe el número de documento.').max(30),
  nombres: z.string().trim().min(1, 'Escribe los nombres.').max(120),
  apellidos: z.string().trim().min(1, 'Escribe los apellidos.').max(120),
  email: z.union([z.literal(''), z.string().trim().email('Escribe un correo válido, como nombre@dominio.com.')]),
  telefono: z.string().trim().max(30),
  direccion: z.string().trim().max(255),
  ciudad: z.string().trim().max(100),
  fechaNacimiento: z.string(),
  notas: z.string(),
  estado: z.enum(EstadoCliente),
});

export type ClienteFormValues = z.infer<typeof clienteSchema>;

export const clienteFormDefaults: ClienteFormValues = {
  tipoDocumento: TipoDocumento.CC,
  numeroDocumento: '',
  nombres: '',
  apellidos: '',
  email: '',
  telefono: '',
  direccion: '',
  ciudad: '',
  fechaNacimiento: '',
  notas: '',
  estado: EstadoCliente.ACTIVO,
};
