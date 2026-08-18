export enum Role {
  ADMIN = 'admin',
  ABOGADO = 'abogado',
  ASISTENTE = 'asistente',
}

export const ROLE_LABELS: Record<Role, string> = {
  [Role.ADMIN]: 'Administrador',
  [Role.ABOGADO]: 'Abogado',
  [Role.ASISTENTE]: 'Asistente',
};
