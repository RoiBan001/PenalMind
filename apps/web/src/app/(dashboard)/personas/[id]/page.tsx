'use client';

import { use, useState } from 'react';
import Link from 'next/link';
import { useRouter } from 'next/navigation';
import { isAxiosError } from 'axios';
import { Alert, Box, Button, Chip, Paper, Stack, Typography } from '@mui/material';
import { usePersonaQuery, useDeletePersona } from '@/hooks/use-personas';
import { ROLE_LABELS } from '@/types/role';

function Field({ label, value }: { label: string; value?: string | null }) {
  return (
    <Box>
      <Typography variant="caption" color="text.secondary">
        {label}
      </Typography>
      <Typography variant="body1">{value || '—'}</Typography>
    </Box>
  );
}

export default function PersonaDetallePage({
  params,
}: {
  params: Promise<{ id: string }>;
}) {
  const { id } = use(params);
  const router = useRouter();
  const { data: persona, isLoading, isError } = usePersonaQuery(id);
  const deletePersona = useDeletePersona();
  const [errorMessage, setErrorMessage] = useState<string | null>(null);

  if (isLoading) {
    return <Typography color="text.secondary">Cargando persona...</Typography>;
  }
  if (isError || !persona) {
    return <Typography color="error">No se encontró la persona.</Typography>;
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
          {persona.nombre} {persona.apellido}
        </Typography>
        <Stack direction="row" spacing={1}>
          <Button component={Link} href="/personas" variant="outlined">
            Volver
          </Button>
          <Button
            component={Link}
            href={`/personas/${id}/editar`}
            variant="outlined"
          >
            Editar
          </Button>
          <Button
            color="error"
            variant="outlined"
            disabled={deletePersona.isPending}
            onClick={async () => {
              if (!confirm('¿Eliminar esta persona? Esta acción no se puede deshacer.')) {
                return;
              }
              setErrorMessage(null);
              try {
                await deletePersona.mutateAsync(id);
                router.push('/personas');
              } catch (error) {
                setErrorMessage(
                  isAxiosError(error)
                    ? (error.response?.data?.message ?? 'No se pudo eliminar la persona.')
                    : 'No se pudo eliminar la persona.',
                );
              }
            }}
          >
            Eliminar
          </Button>
        </Stack>
      </Stack>

      {errorMessage && (
        <Alert severity="error" sx={{ mb: 3 }}>
          {errorMessage}
        </Alert>
      )}

      <Paper variant="outlined" sx={{ p: { xs: 2, sm: 4 } }}>
        <Box
          sx={{
            display: 'grid',
            gridTemplateColumns: { xs: '1fr', md: '1fr 1fr' },
            gap: 3,
          }}
        >
          <Field label="Correo" value={persona.correo} />
          <Field label="Teléfono" value={persona.telefono} />
          <Field label="Rol" value={ROLE_LABELS[persona.rol]} />
        </Box>
      </Paper>

      <Box sx={{ mt: 5 }}>
        <Typography variant="h6" sx={{ fontWeight: 600, mb: 1 }}>
          Cuenta de acceso
        </Typography>

        {persona.usuario ? (
          <Paper variant="outlined" sx={{ p: 3 }}>
            <Stack
              direction={{ xs: 'column', sm: 'row' }}
              spacing={2}
              sx={{ justifyContent: 'space-between', alignItems: { sm: 'center' } }}
            >
              <Box>
                <Typography sx={{ fontWeight: 500 }}>
                  {persona.usuario.username}
                </Typography>
                <Chip
                  sx={{ mt: 0.5 }}
                  label={persona.usuario.enabled ? 'Activo' : 'Inactivo'}
                  size="small"
                  color={persona.usuario.enabled ? 'success' : 'default'}
                />
              </Box>
              <Button
                component={Link}
                href={`/usuarios/${persona.usuario.id}`}
                variant="outlined"
              >
                Gestionar cuenta
              </Button>
            </Stack>
          </Paper>
        ) : (
          <Paper variant="outlined" sx={{ p: 3 }}>
            <Stack
              direction={{ xs: 'column', sm: 'row' }}
              spacing={2}
              sx={{ justifyContent: 'space-between', alignItems: { sm: 'center' } }}
            >
              <Typography color="text.secondary">
                Esta persona todavía no tiene acceso al sistema.
              </Typography>
              <Button
                component={Link}
                href={`/personas/${id}/vincular`}
                variant="contained"
              >
                Vincular cuenta
              </Button>
            </Stack>
          </Paper>
        )}
      </Box>
    </Box>
  );
}
