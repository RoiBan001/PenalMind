'use client';

import { use, useState } from 'react';
import Link from 'next/link';
import { useRouter } from 'next/navigation';
import { isAxiosError } from 'axios';
import { Box, Button, Stack, Typography } from '@mui/material';
import { usePersonaQuery, useUpdatePersona } from '@/hooks/use-personas';
import { PersonaForm } from '@/components/personas/persona-form';

export default function EditarPersonaPage({
  params,
}: {
  params: Promise<{ id: string }>;
}) {
  const { id } = use(params);
  const router = useRouter();
  const { data: persona, isLoading, isError } = usePersonaQuery(id);
  const updatePersona = useUpdatePersona(id);
  const [errorMessage, setErrorMessage] = useState<string | null>(null);

  if (isLoading) {
    return <Typography color="text.secondary">Cargando persona...</Typography>;
  }
  if (isError || !persona) {
    return <Typography color="error">No se encontró la persona.</Typography>;
  }

  return (
    <Box>
      <Stack
        direction="row"
        spacing={2}
        sx={{ mb: 3, justifyContent: 'space-between', alignItems: 'center' }}
      >
        <Typography variant="h4" sx={{ fontWeight: 600 }}>
          Editar persona
        </Typography>
        <Button component={Link} href={`/personas/${id}`} variant="outlined">
          Volver
        </Button>
      </Stack>
      <PersonaForm
        defaultValues={{
          nombre: persona.nombre,
          apellido: persona.apellido,
          correo: persona.correo,
          telefono: persona.telefono ?? '',
          rol: persona.rol,
        }}
        submitLabel="Guardar cambios"
        isSubmitting={updatePersona.isPending}
        errorMessage={errorMessage}
        onSubmit={async (values) => {
          setErrorMessage(null);
          try {
            await updatePersona.mutateAsync({
              ...values,
              telefono: values.telefono || undefined,
            });
            router.push(`/personas/${id}`);
          } catch (error) {
            setErrorMessage(
              isAxiosError(error)
                ? (error.response?.data?.message ?? 'No se pudo guardar la persona.')
                : 'No se pudo guardar la persona.',
            );
          }
        }}
      />
    </Box>
  );
}
