import { apiClient } from '@/lib/api-client';
import type { Persona } from '@/types/persona';
import type { PersonaFormValues } from '@/schemas/persona.schema';

export type PersonaPayload = Partial<PersonaFormValues>;

export function getPersonas(): Promise<Persona[]> {
  return apiClient.get('/personas').then((res) => res.data);
}

export function getPersona(id: string): Promise<Persona> {
  return apiClient.get(`/personas/${id}`).then((res) => res.data);
}

export function createPersona(payload: PersonaPayload): Promise<Persona> {
  return apiClient.post('/personas', payload).then((res) => res.data);
}

export function updatePersona(
  id: string,
  payload: PersonaPayload,
): Promise<Persona> {
  return apiClient.patch(`/personas/${id}`, payload).then((res) => res.data);
}

export function deletePersona(id: string): Promise<void> {
  return apiClient.delete(`/personas/${id}`).then(() => undefined);
}
