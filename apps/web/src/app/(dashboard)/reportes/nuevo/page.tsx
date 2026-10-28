'use client';

import { Suspense, useState } from 'react';
import { useRouter, useSearchParams } from 'next/navigation';
import { isAxiosError } from 'axios';
import { Box } from '@mui/material';
import { CargandoDetalle, PageHeader } from '@penalmind/ui';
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
      cancelarHref={expedienteId ? `/expedientes/${expedienteId}` : '/reportes'}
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
      <PageHeader
        migas={[{ label: 'Reportes', href: '/reportes' }, { label: 'Nuevo reporte' }]}
        titulo="Nuevo reporte"
      />
      <Suspense fallback={<CargandoDetalle etiqueta="Cargando formulario…" />}>
        <NuevoReporteForm />
      </Suspense>
    </Box>
  );
}
