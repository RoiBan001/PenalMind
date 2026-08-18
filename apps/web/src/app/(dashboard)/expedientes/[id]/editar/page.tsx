'use client';

import { use, useEffect, useState } from 'react';
import Link from 'next/link';
import { useRouter } from 'next/navigation';
import { isAxiosError } from 'axios';
import { Box, Button, Stack, Typography } from '@mui/material';
import { useSession } from '@/hooks/use-session';
import { useExpedienteQuery, useUpdateExpediente } from '@/hooks/use-expedientes';
import { canWrite } from '@/lib/permissions';
import { ExpedienteForm } from '@/components/expedientes/expediente-form';

export default function EditarExpedientePage({
  params,
}: {
  params: Promise<{ id: string }>;
}) {
  const { id } = use(params);
  const router = useRouter();
  const { roles } = useSession();
  const { data: expediente, isLoading, isError } = useExpedienteQuery(id);
  const updateExpediente = useUpdateExpediente(id);
  const [errorMessage, setErrorMessage] = useState<string | null>(null);

  useEffect(() => {
    if (!isLoading && !canWrite(roles)) {
      router.replace(`/expedientes/${id}`);
    }
  }, [isLoading, roles, id, router]);

  if (isLoading) {
    return <Typography color="text.secondary">Cargando expediente...</Typography>;
  }
  if (isError || !expediente) {
    return (
      <Typography color="error">
        No se encontró el expediente o no tienes acceso a él.
      </Typography>
    );
  }

  return (
    <Box>
      <Stack
        direction="row"
        spacing={2}
        sx={{ mb: 3, justifyContent: 'space-between', alignItems: 'center' }}
      >
        <Typography variant="h4" sx={{ fontWeight: 600 }}>
          Editar expediente
        </Typography>
        <Button component={Link} href={`/expedientes/${id}`} variant="outlined">
          Volver
        </Button>
      </Stack>
      <ExpedienteForm
        defaultValues={{
          clienteId: expediente.clienteId,
          abogadoResponsableId: expediente.abogadoResponsableId ?? '',
          numeroRadicado: expediente.numeroRadicado ?? '',
          delito: expediente.delito ?? '',
          etapaProcesal: expediente.etapaProcesal,
          estado: expediente.estado,
          fechaApertura: expediente.fechaApertura ?? '',
          resumen: expediente.resumen ?? '',
          compartidosIds: expediente.compartidos.map((p) => p.id),
        }}
        lockClienteId
        submitLabel="Guardar cambios"
        isSubmitting={updateExpediente.isPending}
        errorMessage={errorMessage}
        onSubmit={async (values) => {
          setErrorMessage(null);
          try {
            await updateExpediente.mutateAsync({
              ...values,
              numeroRadicado: values.numeroRadicado || undefined,
              delito: values.delito || undefined,
              fechaApertura: values.fechaApertura || undefined,
              resumen: values.resumen || undefined,
            });
            router.push(`/expedientes/${id}`);
          } catch (error) {
            setErrorMessage(
              isAxiosError(error)
                ? (error.response?.data?.message ??
                    'No se pudo guardar el expediente.')
                : 'No se pudo guardar el expediente.',
            );
          }
        }}
      />
    </Box>
  );
}
