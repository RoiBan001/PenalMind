'use client';

import { useState } from 'react';
import { useRouter } from 'next/navigation';
import { isAxiosError } from 'axios';
import { Box } from '@mui/material';
import { PageHeader } from '@penalmind/ui';
import { PersonaForm } from '@/components/personas/persona-form';
import { useCreatePersona } from '@/hooks/use-personas';
import { personaFormDefaults } from '@/schemas/persona.schema';

export default function NuevaPersonaPage() {
  const router = useRouter();
  const createPersona = useCreatePersona();
  const [errorMessage, setErrorMessage] = useState<string | null>(null);

  return (
    <Box>
      <PageHeader
        migas={[{ label: 'Personas', href: '/personas' }, { label: 'Nueva persona' }]}
        titulo="Nueva persona"
      />
      <PersonaForm
        cancelarHref="/personas"
        defaultValues={personaFormDefaults}
        submitLabel="Crear persona"
        isSubmitting={createPersona.isPending}
        errorMessage={errorMessage}
        onSubmit={async (values) => {
          setErrorMessage(null);
          try {
            const persona = await createPersona.mutateAsync({
              ...values,
              telefono: values.telefono || undefined,
            });
            router.push(`/personas/${persona.id}`);
          } catch (error) {
            setErrorMessage(
              isAxiosError(error)
                ? (error.response?.data?.message ?? 'No se pudo crear la persona.')
                : 'No se pudo crear la persona.',
            );
          }
        }}
      />
    </Box>
  );
}
