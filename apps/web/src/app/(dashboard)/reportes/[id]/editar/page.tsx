'use client';

import { use, useEffect, useState } from 'react';
import { useRouter } from 'next/navigation';
import { isAxiosError } from 'axios';
import { Box } from '@mui/material';
import { CargandoDetalle, ErrorCarga, PageHeader } from '@penalmind/ui';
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
  const { data: reporte, isLoading, isError, refetch } = useReporteQuery(id);
  const updateReporte = useUpdateReporte(id);
  const [errorMessage, setErrorMessage] = useState<string | null>(null);

  useEffect(() => {
    if (!isLoading && !canWrite(roles)) {
      router.replace(`/reportes/${id}`);
    }
  }, [isLoading, roles, id, router]);

  if (isLoading) return <CargandoDetalle etiqueta="Cargando reporte…" />;
  if (isError || !reporte) {
    return <ErrorCarga titulo="No se pudo cargar el reporte." onReintentar={() => refetch()} />;
  }

  return (
    <Box>
      <PageHeader
        migas={[{ label: 'Reportes', href: '/reportes' }, { label: reporte.titulo, href: `/reportes/${id}` }, { label: 'Editar' }]}
        titulo="Editar reporte"
      />
      <ReporteForm
        cancelarHref={`/reportes/${id}`}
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
