'use client';

import { use, useRef, useState } from 'react';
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
  Table,
  TableBody,
  TableCell,
  TableContainer,
  TableHead,
  TableRow,
  Typography,
} from '@mui/material';
import { useSession } from '@/hooks/use-session';
import {
  useDeleteDocumento,
  useDocumentoQuery,
  useUploadNuevaVersion,
} from '@/hooks/use-documentos';
import { getDownloadUrl } from '@/lib/api/documentos';
import { canDelete, canWrite } from '@/lib/permissions';
import { ESTADO_OCR_LABELS } from '@/types/labels';
import { formatBytes } from '@/lib/format';

export default function DocumentoDetallePage({
  params,
}: {
  params: Promise<{ id: string }>;
}) {
  const { id } = use(params);
  const router = useRouter();
  const { roles } = useSession();
  const { data: documento, isLoading, isError } = useDocumentoQuery(id);
  const uploadVersion = useUploadNuevaVersion(id, documento?.expedienteId ?? '');
  const deleteDocumento = useDeleteDocumento(documento?.expedienteId ?? '');
  const fileInputRef = useRef<HTMLInputElement>(null);
  const [errorMessage, setErrorMessage] = useState<string | null>(null);
  const [descargando, setDescargando] = useState<string | null>(null);

  if (isLoading) {
    return <Typography color="text.secondary">Cargando documento...</Typography>;
  }
  if (isError || !documento) {
    return (
      <Typography color="error">
        No se encontró el documento o no tienes acceso a él.
      </Typography>
    );
  }

  const versionesOrdenadas = [...documento.versiones].sort(
    (a, b) => b.version - a.version,
  );
  const ultima = versionesOrdenadas[0];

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
            {documento.nombre}
          </Typography>
          <Typography
            component={Link}
            href={`/expedientes/${documento.expedienteId}`}
            variant="body2"
            color="text.secondary"
            sx={{ textDecoration: 'none', '&:hover': { textDecoration: 'underline' } }}
          >
            Ver expediente
          </Typography>
        </Box>
        <Stack direction="row" spacing={1}>
          {canWrite(roles) && (
            <>
              <input
                type="file"
                ref={fileInputRef}
                hidden
                accept=".pdf,.doc,.docx,.jpg,.jpeg,.png,.webp"
                onChange={async (e) => {
                  const file = e.target.files?.[0];
                  e.target.value = '';
                  if (!file) return;
                  setErrorMessage(null);
                  try {
                    await uploadVersion.mutateAsync(file);
                  } catch (error) {
                    setErrorMessage(
                      isAxiosError(error)
                        ? (error.response?.data?.message ?? 'No se pudo subir la nueva versión.')
                        : 'No se pudo subir la nueva versión.',
                    );
                  }
                }}
              />
              <Button
                variant="outlined"
                disabled={uploadVersion.isPending}
                onClick={() => fileInputRef.current?.click()}
              >
                {uploadVersion.isPending ? 'Subiendo...' : 'Subir nueva versión'}
              </Button>
            </>
          )}
          {canDelete(roles) && (
            <Button
              color="error"
              variant="outlined"
              disabled={deleteDocumento.isPending}
              onClick={async () => {
                if (
                  !confirm(
                    '¿Eliminar este documento y todas sus versiones? Esta acción no se puede deshacer.',
                  )
                ) {
                  return;
                }
                await deleteDocumento.mutateAsync(id);
                router.push(`/expedientes/${documento.expedienteId}`);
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

      {documento.categoria && (
        <Typography color="text.secondary" sx={{ mb: 2 }}>
          Categoría: {documento.categoria}
        </Typography>
      )}

      <TableContainer component={Paper} variant="outlined">
        <Table>
          <TableHead>
            <TableRow>
              <TableCell>Versión</TableCell>
              <TableCell>Archivo</TableCell>
              <TableCell>Tamaño</TableCell>
              <TableCell>Subido</TableCell>
              <TableCell>OCR</TableCell>
              <TableCell />
            </TableRow>
          </TableHead>
          <TableBody>
            {versionesOrdenadas.map((version) => (
              <TableRow key={version.id} hover>
                <TableCell>v{version.version}</TableCell>
                <TableCell>{version.nombreOriginal}</TableCell>
                <TableCell>{formatBytes(version.tamanoBytes)}</TableCell>
                <TableCell>
                  {version.subidoPorNombre || '—'}
                </TableCell>
                <TableCell>
                  <Chip
                    label={ESTADO_OCR_LABELS[version.estadoOcr]}
                    size="small"
                    color={version.estadoOcr === 'COMPLETADO' ? 'success' : 'default'}
                  />
                </TableCell>
                <TableCell>
                  <Button
                    size="small"
                    disabled={descargando === version.id}
                    onClick={async () => {
                      setDescargando(version.id);
                      try {
                        const url = await getDownloadUrl(id, version.id);
                        window.open(url, '_blank');
                      } finally {
                        setDescargando(null);
                      }
                    }}
                  >
                    {descargando === version.id ? 'Generando...' : 'Descargar'}
                  </Button>
                </TableCell>
              </TableRow>
            ))}
          </TableBody>
        </Table>
      </TableContainer>

      {ultima?.textoExtraido && (
        <Box sx={{ mt: 4 }}>
          <Typography variant="h6" sx={{ fontWeight: 600, mb: 1 }}>
            Texto extraído (última versión)
          </Typography>
          <Paper variant="outlined" sx={{ p: 3, maxHeight: 400, overflow: 'auto' }}>
            <Typography variant="body2" sx={{ whiteSpace: 'pre-wrap' }}>
              {ultima.textoExtraido}
            </Typography>
          </Paper>
        </Box>
      )}
    </Box>
  );
}
