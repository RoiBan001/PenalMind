'use client';

import { Suspense, useState } from 'react';
import { useRouter, useSearchParams } from 'next/navigation';
import { isAxiosError } from 'axios';
import { Box, Typography } from '@mui/material';
import { ReporteForm } from '@/components/reportes/reporte-form';
import { useCreateReporte } from '@/hooks/use-reportes';
import { reporteFormDefaults } from '@/schemas/reporte.schema';

function NuevoReporteForm() {
  const router = useRouter();
  const searchParams = useSearchParams();
  const expedienteId = searchParams.get('expedienteId') ?? '';
  const createReporte = useCreateReporte();
  const [errorMessage, setErrorMessage] = useState<string | null>(null);

  return (
    <ReporteForm
      defaultValues={{ ...reporteFormDefaults, expedienteId }}
      lockExpedienteId={Boolean(expedienteId)}
      submitLabel="Crear reporte"
      isSubmitting={createReporte.isPending}
      errorMessage={errorMessage}
      onSubmit={async (values) => {
        setErrorMessage(null);
        try {
          const reporte = await createReporte.mutateAsync(values);
          router.push(`/reportes/${reporte.id}`);
        } catch (error) {
          setErrorMessage(
            isAxiosError(error)
              ? (error.response?.data?.message ?? 'No se pudo crear el reporte.')
              : 'No se pudo crear el reporte.',
          );
        }
      }}
    />
  );
}

export default function NuevoReportePage() {
  return (
    <Box>
      <Typography variant="h4" sx={{ fontWeight: 600, mb: 3 }}>
        Nuevo reporte
      </Typography>
      <Suspense fallback={<Typography color="text.secondary">Cargando...</Typography>}>
        <NuevoReporteForm />
      </Suspense>
    </Box>
  );
}
