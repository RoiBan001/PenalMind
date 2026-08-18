'use client';

import { use } from 'react';
import Link from 'next/link';
import { useRouter } from 'next/navigation';
import { Box, Button, Stack, Typography } from '@mui/material';
import { useSession } from '@/hooks/use-session';
import { useDeleteReporte, useReporteQuery } from '@/hooks/use-reportes';
import { canDelete, canWrite } from '@/lib/permissions';
import { ReporteFicha } from '@/components/reportes/reporte-ficha';

export default function ReporteDetallePage({
  params,
}: {
  params: Promise<{ id: string }>;
}) {
  const { id } = use(params);
  const router = useRouter();
  const { roles } = useSession();
  const { data: reporte, isLoading, isError } = useReporteQuery(id);
  const deleteReporte = useDeleteReporte();

  if (isLoading) {
    return <Typography color="text.secondary">Cargando reporte...</Typography>;
  }
  if (isError || !reporte) {
    return <Typography color="error">No se encontró el reporte.</Typography>;
  }

  return (
    <Box>
      <Stack
        direction={{ xs: 'column', sm: 'row' }}
        spacing={2}
        sx={{
          mb: 3,
          justifyContent: 'space-between',
          alignItems: { xs: 'flex-start', sm: 'center' },
        }}
      >
        <Box>
          <Typography variant="h4" sx={{ fontWeight: 600 }}>
            {reporte.titulo}
          </Typography>
          {reporte.expediente && (
            <Typography
              component={Link}
              href={`/expedientes/${reporte.expedienteId}`}
              variant="body2"
              color="text.secondary"
              sx={{ textDecoration: 'none', '&:hover': { textDecoration: 'underline' } }}
            >
              {reporte.expediente.cliente
                ? `${reporte.expediente.cliente.nombres} ${reporte.expediente.cliente.apellidos}`
                : 'Ver expediente'}
            </Typography>
          )}
        </Box>
        <Stack direction="row" spacing={1}>
          <Button component={Link} href="/reportes" variant="outlined">
            Volver
          </Button>
          {canWrite(roles) && (
            <Button
              component={Link}
              href={`/reportes/${id}/editar`}
              variant="outlined"
            >
              Editar
            </Button>
          )}
          {canDelete(roles) && (
            <Button
              color="error"
              variant="outlined"
              disabled={deleteReporte.isPending}
              onClick={async () => {
                if (
                  !confirm(
                    '¿Eliminar este reporte? Esta acción no se puede deshacer.',
                  )
                ) {
                  return;
                }
                await deleteReporte.mutateAsync(id);
                router.push('/reportes');
              }}
            >
              Eliminar
            </Button>
          )}
        </Stack>
      </Stack>

      <ReporteFicha reporte={reporte} />
    </Box>
  );
}
