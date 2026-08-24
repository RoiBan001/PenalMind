'use client';

import { use, useState } from 'react';
import Link from 'next/link';
import { useRouter } from 'next/navigation';
import { isAxiosError } from 'axios';
import {
  Alert,
  Box,
  Button,
  List,
  ListItemButton,
  Stack,
  Typography,
} from '@mui/material';
import { useSession } from '@/hooks/use-session';
import { useDeleteExpediente, useExpedienteQuery } from '@/hooks/use-expedientes';
import { useReportesQuery } from '@/hooks/use-reportes';
import { canDelete, canWrite } from '@/lib/permissions';
import { ExpedienteFicha } from '@/components/expedientes/expediente-ficha';
import { ActuacionesSection } from '@/components/expedientes/actuaciones-section';
import { AnalisisIaSection } from '@/components/expedientes/analisis-ia-section';
import { DocumentosSection } from '@/components/documentos/documentos-section';
import { ESTADO_REPORTE_LABELS, TIPO_REPORTE_LABELS } from '@/types/labels';

export default function ExpedienteDetallePage({
  params,
}: {
  params: Promise<{ id: string }>;
}) {
  const { id } = use(params);
  const router = useRouter();
  const { roles } = useSession();
  const { data: expediente, isLoading, isError } = useExpedienteQuery(id);
  const { data: reportes } = useReportesQuery(id);
  const deleteExpediente = useDeleteExpediente();
  const [errorMessage, setErrorMessage] = useState<string | null>(null);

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
            {expediente.cliente
              ? `${expediente.cliente.nombres} ${expediente.cliente.apellidos}`
              : 'Expediente'}
          </Typography>
          {expediente.cliente && (
            <Typography
              component={Link}
              href={`/clientes/${expediente.clienteId}`}
              variant="body2"
              color="text.secondary"
              sx={{ textDecoration: 'none', '&:hover': { textDecoration: 'underline' } }}
            >
              Ver cliente
            </Typography>
          )}
        </Box>
        <Stack direction="row" spacing={1}>
          <Button component={Link} href="/expedientes" variant="outlined">
            Volver
          </Button>
          {canWrite(roles) && (
            <Button
              component={Link}
              href={`/expedientes/${id}/editar`}
              variant="outlined"
            >
              Editar
            </Button>
          )}
          {canDelete(roles) && (
            <Button
              color="error"
              variant="outlined"
              disabled={deleteExpediente.isPending}
              onClick={async () => {
                if (
                  !confirm(
                    '¿Eliminar este expediente? Esta acción no se puede deshacer.',
                  )
                ) {
                  return;
                }
                setErrorMessage(null);
                try {
                  await deleteExpediente.mutateAsync(id);
                  router.push('/expedientes');
                } catch (error) {
                  setErrorMessage(
                    isAxiosError(error)
                      ? (error.response?.data?.message ??
                          'No se pudo eliminar el expediente.')
                      : 'No se pudo eliminar el expediente.',
                  );
                }
              }}
            >
              Eliminar
            </Button>
          )}
        </Stack>
      </Stack>

      {errorMessage && (
        <Alert severity="error" sx={{ mb: 3 }}>
          {errorMessage}
        </Alert>
      )}

      <ExpedienteFicha expediente={expediente} />

      <ActuacionesSection expedienteId={id} canContribute={canWrite(roles)} />

      <DocumentosSection expedienteId={id} canContribute={canWrite(roles)} />

      <AnalisisIaSection expedienteId={id} canContribute={canWrite(roles)} />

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
              href={`/reportes/nuevo?expedienteId=${id}`}
              size="small"
            >
              + Nuevo reporte
            </Button>
          )}
        </Stack>

        {reportes && reportes.length === 0 && (
          <Typography variant="body2" color="text.secondary">
            Este expediente todavía no tiene reportes.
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
                sx={{ display: 'flex', justifyContent: 'space-between', gap: 2 }}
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
