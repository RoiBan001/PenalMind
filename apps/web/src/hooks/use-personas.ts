import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query';
import {
  createPersona,
  deletePersona,
  getPersona,
  getPersonas,
  updatePersona,
  type PersonaPayload,
} from '@/lib/api/personas';

const personasKey = ['personas'] as const;
const personaKey = (id: string) => ['personas', id] as const;

export function usePersonasQuery() {
  return useQuery({ queryKey: personasKey, queryFn: getPersonas });
}

export function usePersonaQuery(id: string) {
  return useQuery({
    queryKey: personaKey(id),
    queryFn: () => getPersona(id),
    enabled: Boolean(id),
  });
}

export function useCreatePersona() {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: (payload: PersonaPayload) => createPersona(payload),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: personasKey });
    },
  });
}

export function useUpdatePersona(id: string) {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: (payload: PersonaPayload) => updatePersona(id, payload),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: personasKey });
      queryClient.invalidateQueries({ queryKey: personaKey(id) });
    },
  });
}

export function useDeletePersona() {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: (id: string) => deletePersona(id),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: personasKey });
    },
  });
}
