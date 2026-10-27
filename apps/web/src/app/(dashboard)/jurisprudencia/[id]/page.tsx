'use client';

import { use, useState } from 'react';
import Link from 'next/link';
import { useRouter } from 'next/navigation';
import { isAxiosError } from 'axios';
import {
  Alert,
  Box,
  Button,
  Chip,
  Paper,
  Stack,
  Typography,
} from '@mui/material';
import { useSession } from '@/hooks/use-session';
import {
  useDeleteJurisprudencia,
  useHistorialJurisprudenciaQuery,
  useJurisprudenciaQuery,
} from '@/hooks/use-jurisprudencia';
import { getDownloadUrl } from '@/lib/api/jurisprudencia';
import { canDelete, canWrite } from '@/lib/permissions';
import { formatFechaLarga } from '@/lib/format';
import { FUENTE_JURISPRUDENCIA_LABELS, TIPO_JURISPRUDENCIA_LABELS } from '@/types/labels';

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

export default function JurisprudenciaDetallePage({
  params,
}: {
  params: Promise<{ id: string }>;
}) {
  const { id } = use(params);
  const router = useRouter();
  const { roles } = useSession();
  const { data: jurisprudencia, isLoading, isError } = useJurisprudenciaQuery(id);
  const { data: historial } = useHistorialJurisprudenciaQuery(id);
  const deleteJurisprudencia = useDeleteJurisprudencia();
  const [errorMessage, setErrorMessage] = useState<string | null>(null);
  const [downloading, setDownloading] = useState(false);

  if (isLoading) {
    return <Typography color="text.secondary">Cargando jurisprudencia...</Typography>;
  }
  if (isError || !jurisprudencia) {
    return <Typography color="error">No se encontró la jurisprudencia.</Typography>;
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
            {jurisprudencia.identificador}
          </Typography>
          <Chip
            sx={{ mt: 1 }}
            size="small"
            label={FUENTE_JURISPRUDENCIA_LABELS[jurisprudencia.fuente]}
          />
        </Box>
        <Stack direction="row" spacing={1}>
          <Button component={Link} href="/jurisprudencia" variant="outlined">
            Volver
          </Button>
          {jurisprudencia.storageKey && (
            <Button
              variant="outlined"
              disabled={downloading}
              onClick={async () => {
                setErrorMessage(null);
                setDownloading(true);
                try {
                  const url = await getDownloadUrl(id);
                  window.open(url, '_blank');
                } catch {
                  setErrorMessage('No se pudo obtener el archivo.');
                } finally {
                  setDownloading(false);
                }
              }}
            >
              Descargar
            </Button>
          )}
          {canWrite(roles) && (
            <Button
              component={Link}
              href={`/jurisprudencia/${id}/editar`}
              variant="outlined"
            >
              Editar
            </Button>
          )}
          {canDelete(roles) && (
            <Button
              color="error"
              variant="outlined"
              disabled={deleteJurisprudencia.isPending}
              onClick={async () => {
                if (
                  !confirm(
                    '¿Eliminar esta jurisprudencia? Esta acción no se puede deshacer.',
                  )
                ) {
                  return;
                }
                setErrorMessage(null);
                try {
                  await deleteJurisprudencia.mutateAsync(id);
                  router.push('/jurisprudencia');
                } catch (error) {
                  setErrorMessage(
                    isAxiosError(error)
                      ? (error.response?.data?.message ??
                          'No se pudo eliminar la jurisprudencia.')
                      : 'No se pudo eliminar la jurisprudencia.',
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

      <Paper variant="outlined" sx={{ p: { xs: 2, sm: 4 } }}>
        <Box
          sx={{
            display: 'grid',
            gridTemplateColumns: { xs: '1fr', md: '1fr 1fr' },
            gap: 3,
          }}
        >
          <Field label="Tipo" value={TIPO_JURISPRUDENCIA_LABELS[jurisprudencia.tipo]} />
          <Field label="Corporación" value={jurisprudencia.corporacion} />
          <Field label="Fecha" value={jurisprudencia.fecha} />
          <Field label="Magistrado ponente" value={jurisprudencia.magistradoPonente} />
          <Field label="Tema" value={jurisprudencia.tema} />
          {jurisprudencia.vigencia && (
            <Field label="Vigencia" value={jurisprudencia.vigencia} />
          )}
          <Field label="URL de la fuente" value={jurisprudencia.fuenteUrl} />
        </Box>
      </Paper>

      {jurisprudencia.resumen && (
        <Box sx={{ mt: 5 }}>
          <Typography variant="h6" sx={{ fontWeight: 600, mb: 1 }}>
            Resumen
          </Typography>
          <Paper variant="outlined" sx={{ p: 3 }}>
            <Typography sx={{ whiteSpace: 'pre-wrap' }}>
              {jurisprudencia.resumen}
            </Typography>
          </Paper>
        </Box>
      )}

      {jurisprudencia.textoCompleto && (
        <Box sx={{ mt: 5 }}>
          <Typography variant="h6" sx={{ fontWeight: 600, mb: 1 }}>
            Texto completo
          </Typography>
          <Paper variant="outlined" sx={{ p: 3, maxHeight: 480, overflow: 'auto' }}>
            <Typography sx={{ whiteSpace: 'pre-wrap' }}>
              {jurisprudencia.textoCompleto}
            </Typography>
          </Paper>
        </Box>
      )}

      {historial && historial.length > 0 && (
        <Box sx={{ mt: 5 }}>
          <Typography variant="h6" sx={{ fontWeight: 600, mb: 1 }}>
            Historial de cambios
          </Typography>
          <Typography variant="body2" color="text.secondary" sx={{ mb: 2 }}>
            Cambios detectados automáticamente por el job de sincronización
            periódica.
          </Typography>
          <Paper variant="outlined">
            <Stack divider={<Box sx={{ borderBottom: 1, borderColor: 'divider' }} />}>
              {historial.map((cambio) => (
                <Box key={cambio.id} sx={{ p: 2 }}>
                  <Typography variant="body2">
                    <strong>{formatFechaLarga(cambio.detectadoEn)}:</strong>{' '}
                    {cambio.descripcion}
                  </Typography>
                </Box>
              ))}
            </Stack>
          </Paper>
        </Box>
      )}
    </Box>
  );
}
