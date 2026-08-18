import type { Role } from './role';
import type { Usuario } from './usuario';

export interface Persona {
  id: string;
  nombre: string;
  apellido: string;
  correo: string;
  telefono?: string;
  rol: Role;
  usuario?: Usuario;
  createdAt: string;
  updatedAt: string;
}
