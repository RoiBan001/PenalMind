import type { Persona } from './persona';

export interface Usuario {
  id: string;
  keycloakId: string;
  username: string;
  enabled: boolean;
  personaId: string;
  persona?: Persona;
  createdAt: string;
  updatedAt: string;
}
