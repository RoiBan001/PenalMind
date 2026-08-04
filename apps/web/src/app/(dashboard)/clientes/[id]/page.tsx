'use client';

import { use } from 'react';
import Link from 'next/link';
import { useRouter } from 'next/navigation';
import { Box, Button, List, ListItemButton, Stack, Typography } from '@mui/material';
import { useSession } from '@/hooks/use-session';
import { useClienteQuery, useDeleteCliente } from '@/hooks/use-clientes';
import { useReportesQuery } from '@/hooks/use-reportes';
import { canDelete, canWrite } from '@/lib/permissions';
import { ClienteFicha } from '@/components/clientes/cliente-ficha';
import { ESTADO_REPORTE_LABELS, TIPO_REPORTE_LABELS } from '@/types/labels';

export default function ClienteDetallePage({
  params,
}: {
  params: Promise<{ id: string }>;
}) {
  const { id } = use(params);
  const router = useRouter();
  const { roles } = useSession();
  const { data: cliente, isLoading, isError } = useClienteQuery(id);
  const { data: reportes } = useReportesQuery(id);
  const deleteCliente = useDeleteCliente();

  if (isLoading) {
    return <Typography color="text.secondary">Cargando cliente...</Typography>;
  }
  if (isError || !cliente) {
    return <Typography color="error">No se encontró el cliente.</Typography>;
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
        <Typography variant="h4" sx={{ fontWeight: 600 }}>
          {cliente.nombres} {cliente.apellidos}
        </Typography>
        <Stack direction="row" spacing={1}>
          <Button component={Link} href="/clientes" variant="outlined">
            Volver
          </Button>
          {canWrite(roles) && (
            <Button
              component={Link}
              href={`/clientes/${id}/editar`}
              variant="outlined"
            >
              Editar
            </Button>
          )}
          {canDelete(roles) && (
            <Button
              color="error"
              variant="outlined"
              disabled={deleteCliente.isPending}
              onClick={async () => {
                if (
                  !confirm(
                    '¿Eliminar este cliente? Esta acción no se puede deshacer.',
                  )
                ) {
                  return;
                }
                await deleteCliente.mutateAsync(id);
                router.push('/clientes');
              }}
            >
              Eliminar
            </Button>
          )}
        </Stack>
      </Stack>

      <ClienteFicha cliente={cliente} />

      <Box sx={{ mt: 5 }}>
        <Stack
          direction="row"
          sx={{ mb: 1, justifyContent: 'space-between', alignItems: 'center' }}
        >
          <Typography variant="h6" sx={{ fontWeight: 600 }}>
            Reportes
          </Typography>
          {canWrite(roles) && (
            <Button
              component={Link}
              href={`/reportes/nuevo?clienteId=${id}`}
              size="small"
            >
              + Nuevo reporte
            </Button>
          )}
        </Stack>

        {reportes && reportes.length === 0 && (
          <Typography variant="body2" color="text.secondary">
            Este cliente todavía no tiene reportes.
          </Typography>
        )}

        {reportes && reportes.length > 0 && (
          <List sx={{ border: 1, borderColor: 'divider', borderRadius: 1, py: 0 }}>
            {reportes.map((reporte) => (
              <ListItemButton
                key={reporte.id}
                component={Link}
                href={`/reportes/${reporte.id}`}
                divider
                sx={{
                  display: 'flex',
                  justifyContent: 'space-between',
                  gap: 2,
                }}
              >
                <Typography sx={{ fontWeight: 500 }}>{reporte.titulo}</Typography>
                <Typography variant="caption" color="text.secondary">
                  {TIPO_REPORTE_LABELS[reporte.tipo]} ·{' '}
                  {ESTADO_REPORTE_LABELS[reporte.estado]}
                </Typography>
              </ListItemButton>
            ))}
          </List>
        )}
      </Box>
    </Box>
  );
}
