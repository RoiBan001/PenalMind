'use client';

import { use } from 'react';
import Link from 'next/link';
import { useRouter } from 'next/navigation';
import { Box, Button, Chip, List, ListItemButton, Stack, Typography } from '@mui/material';
import { useSession } from '@/hooks/use-session';
import { useClienteQuery, useDeleteCliente } from '@/hooks/use-clientes';
import { useExpedientesQuery } from '@/hooks/use-expedientes';
import { canDelete, canWrite } from '@/lib/permissions';
import { ClienteFicha } from '@/components/clientes/cliente-ficha';
import { ESTADO_EXPEDIENTE_LABELS, ETAPA_PROCESAL_LABELS } from '@/types/labels';

export default function ClienteDetallePage({
  params,
}: {
  params: Promise<{ id: string }>;
}) {
  const { id } = use(params);
  const router = useRouter();
  const { roles } = useSession();
  const { data: cliente, isLoading, isError } = useClienteQuery(id);
  const { data: expedientes } = useExpedientesQuery(id);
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
            Expedientes
          </Typography>
          {canWrite(roles) && (
            <Button
              component={Link}
              href={`/expedientes/nuevo?clienteId=${id}`}
              size="small"
            >
              + Nuevo expediente
            </Button>
          )}
        </Stack>

        {expedientes && expedientes.length === 0 && (
          <Typography variant="body2" color="text.secondary">
            Este cliente todavía no tiene expedientes.
          </Typography>
        )}

        {expedientes && expedientes.length > 0 && (
          <List sx={{ border: 1, borderColor: 'divider', borderRadius: 1, py: 0 }}>
            {expedientes.map((expediente) => (
              <ListItemButton
                key={expediente.id}
                component={Link}
                href={`/expedientes/${expediente.id}`}
                divider
                sx={{
                  display: 'flex',
                  justifyContent: 'space-between',
                  gap: 2,
                }}
              >
                <Typography sx={{ fontWeight: 500 }}>
                  {expediente.numeroRadicado || 'Sin radicado'}
                  {expediente.delito ? ` · ${expediente.delito}` : ''}
                </Typography>
                <Stack direction="row" spacing={1} sx={{ alignItems: 'center' }}>
                  <Typography variant="caption" color="text.secondary">
                    {ETAPA_PROCESAL_LABELS[expediente.etapaProcesal]}
                  </Typography>
                  <Chip
                    label={ESTADO_EXPEDIENTE_LABELS[expediente.estado]}
                    size="small"
                  />
                </Stack>
              </ListItemButton>
            ))}
          </List>
        )}
      </Box>
    </Box>
  );
}
