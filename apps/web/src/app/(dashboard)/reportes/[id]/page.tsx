'use client';

import { use, useState } from 'react';
import { useRouter } from 'next/navigation';
import { Box, Button } from '@mui/material';
import { CargandoDetalle, ConfirmDialog, ErrorCarga, Etiqueta, PageHeader } from '@penalmind/ui';
import { useSession } from '@/hooks/use-session';
import { useDeleteReporte, useReporteQuery } from '@/hooks/use-reportes';
import { canDelete, canWrite } from '@/lib/permissions';
import { mensajeError, TONO_ESTADO_REPORTE } from '@/lib/estados';
import { ReporteFicha } from '@/components/reportes/reporte-ficha';
import { ESTADO_REPORTE_LABELS, TIPO_REPORTE_LABELS } from '@/types/labels';

export default function ReporteDetallePage({
  params,
}: {
  params: Promise<{ id: string }>;
}) {
  const { id } = use(params);
  const router = useRouter();
  const { roles } = useSession();
  const { data: reporte, isLoading, isError, refetch } = useReporteQuery(id);
  const deleteReporte = useDeleteReporte();
  const [confirmar, setConfirmar] = useState(false);
  const [errorEliminar, setErrorEliminar] = useState<string | null>(null);

  if (isLoading) return <CargandoDetalle etiqueta="Cargando reporte…" />;
  if (isError || !reporte) {
    return (
      <ErrorCarga
        titulo="No se pudo abrir el reporte."
        descripcion="Puede que no exista o que no tengas acceso al expediente."
        onReintentar={() => refetch()}
      />
    );
  }

  const cliente = reporte.expediente?.cliente
    ? `${reporte.expediente.cliente.nombres} ${reporte.expediente.cliente.apellidos}`
    : 'Expediente';

  return (
    <Box>
      <PageHeader
        migas={[
          { label: 'Reportes', href: '/reportes' },
          ...(reporte.expediente ? [{ label: cliente, href: `/expedientes/${reporte.expedienteId}` }] : []),
          { label: reporte.titulo },
        ]}
        titulo={reporte.titulo}
        acciones={
          <>
            {canWrite(roles) && (
              <Button href={`/reportes/${id}/editar`} variant="outlined">
                Editar
              </Button>
            )}
            {canDelete(roles) && (
              <Button color="error" variant="outlined" onClick={() => setConfirmar(true)}>
                Eliminar
              </Button>
            )}
          </>
        }
      >
        <Box sx={{ mt: 1, display: 'flex', gap: 1, flexWrap: 'wrap' }}>
          <Etiqueta tono="neutro">{TIPO_REPORTE_LABELS[reporte.tipo]}</Etiqueta>
          <Etiqueta tono={TONO_ESTADO_REPORTE[reporte.estado]}>{ESTADO_REPORTE_LABELS[reporte.estado]}</Etiqueta>
        </Box>
      </PageHeader>

      <ReporteFicha reporte={reporte} />

      <ConfirmDialog
        open={confirmar}
        titulo={`¿Eliminar el reporte “${reporte.titulo}”?`}
        descripcion="Esta acción no se puede deshacer."
        etiquetaConfirmar="Eliminar reporte"
        cargando={deleteReporte.isPending}
        error={errorEliminar}
        onCerrar={() => {
          setConfirmar(false);
          setErrorEliminar(null);
        }}
        onConfirmar={async () => {
          setErrorEliminar(null);
          try {
            await deleteReporte.mutateAsync(id);
            router.push('/reportes');
          } catch (error) {
            setErrorEliminar(mensajeError(error, 'No se pudo eliminar el reporte.'));
          }
        }}
      />
    </Box>
  );
}
