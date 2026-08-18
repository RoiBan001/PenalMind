'use client';

import { Suspense, useState } from 'react';
import { useRouter, useSearchParams } from 'next/navigation';
import { isAxiosError } from 'axios';
import { Box, Typography } from '@mui/material';
import { ExpedienteForm } from '@/components/expedientes/expediente-form';
import { useCreateExpediente } from '@/hooks/use-expedientes';
import { expedienteFormDefaults } from '@/schemas/expediente.schema';

function NuevoExpedienteForm() {
  const router = useRouter();
  const searchParams = useSearchParams();
  const clienteId = searchParams.get('clienteId') ?? '';
  const createExpediente = useCreateExpediente();
  const [errorMessage, setErrorMessage] = useState<string | null>(null);

  return (
    <ExpedienteForm
      defaultValues={{ ...expedienteFormDefaults, clienteId }}
      lockClienteId={Boolean(clienteId)}
      submitLabel="Crear expediente"
      isSubmitting={createExpediente.isPending}
      errorMessage={errorMessage}
      onSubmit={async (values) => {
        setErrorMessage(null);
        try {
          const expediente = await createExpediente.mutateAsync({
            ...values,
            numeroRadicado: values.numeroRadicado || undefined,
            delito: values.delito || undefined,
            fechaApertura: values.fechaApertura || undefined,
            resumen: values.resumen || undefined,
          });
          router.push(`/expedientes/${expediente.id}`);
        } catch (error) {
          setErrorMessage(
            isAxiosError(error)
              ? (error.response?.data?.message ??
                  'No se pudo crear el expediente.')
              : 'No se pudo crear el expediente.',
          );
        }
      }}
    />
  );
}

export default function NuevoExpedientePage() {
  return (
    <Box>
      <Typography variant="h4" sx={{ fontWeight: 600, mb: 3 }}>
        Nuevo expediente
      </Typography>
      <Suspense fallback={<Typography color="text.secondary">Cargando...</Typography>}>
        <NuevoExpedienteForm />
      </Suspense>
    </Box>
  );
}
