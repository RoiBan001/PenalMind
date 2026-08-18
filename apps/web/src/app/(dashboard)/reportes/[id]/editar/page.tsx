'use client';

import { use, useEffect, useState } from 'react';
import Link from 'next/link';
import { useRouter } from 'next/navigation';
import { isAxiosError } from 'axios';
import { Box, Button, Stack, Typography } from '@mui/material';
import { useSession } from '@/hooks/use-session';
import { useReporteQuery, useUpdateReporte } from '@/hooks/use-reportes';
import { canWrite } from '@/lib/permissions';
import { ReporteForm } from '@/components/reportes/reporte-form';

export default function EditarReportePage({
  params,
}: {
  params: Promise<{ id: string }>;
}) {
  const { id } = use(params);
  const router = useRouter();
  const { roles } = useSession();
  const { data: reporte, isLoading, isError } = useReporteQuery(id);
  const updateReporte = useUpdateReporte(id);
  const [errorMessage, setErrorMessage] = useState<string | null>(null);

  useEffect(() => {
    if (!isLoading && !canWrite(roles)) {
      router.replace(`/reportes/${id}`);
    }
  }, [isLoading, roles, id, router]);

  if (isLoading) {
    return <Typography color="text.secondary">Cargando reporte...</Typography>;
  }
  if (isError || !reporte) {
    return <Typography color="error">No se encontró el reporte.</Typography>;
  }

  return (
    <Box>
      <Stack
        direction="row"
        spacing={2}
        sx={{ mb: 3, justifyContent: 'space-between', alignItems: 'center' }}
      >
        <Typography variant="h4" sx={{ fontWeight: 600 }}>
          Editar reporte
        </Typography>
        <Button component={Link} href={`/reportes/${id}`} variant="outlined">
          Volver
        </Button>
      </Stack>
      <ReporteForm
        defaultValues={{
          expedienteId: reporte.expedienteId,
          titulo: reporte.titulo,
          tipo: reporte.tipo,
          contenido: reporte.contenido,
          estado: reporte.estado,
        }}
        lockExpedienteId
        submitLabel="Guardar cambios"
        isSubmitting={updateReporte.isPending}
        errorMessage={errorMessage}
        onSubmit={async (values) => {
          setErrorMessage(null);
          try {
            await updateReporte.mutateAsync(values);
            router.push(`/reportes/${id}`);
          } catch (error) {
            setErrorMessage(
              isAxiosError(error)
                ? (error.response?.data?.message ?? 'No se pudo guardar el reporte.')
                : 'No se pudo guardar el reporte.',
            );
          }
        }}
      />
    </Box>
  );
}
