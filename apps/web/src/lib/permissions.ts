// Espejo del RolesGuard del backend (apps/api/src/auth/role.enum.ts):
// admin hace de todo, abogado puede crear/editar, asistente solo lee.
const WRITE_ROLES = ['admin', 'abogado'];
const DELETE_ROLES = ['admin'];

export function canWrite(roles: string[]): boolean {
  return roles.some((role) => WRITE_ROLES.includes(role));
}

export function canDelete(roles: string[]): boolean {
  return roles.some((role) => DELETE_ROLES.includes(role));
}

// El modulo de Personas/Usuarios es admin-only en el backend (PersonasController/UsuariosController).
export function isAdmin(roles: string[]): boolean {
  return roles.includes('admin');
}
