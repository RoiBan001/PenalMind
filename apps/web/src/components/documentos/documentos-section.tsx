'use client';

import { useState } from 'react';
import Link from 'next/link';
import { isAxiosError } from 'axios';
import {
  Alert,
  Box,
  Button,
  Chip,
  Dialog,
  DialogActions,
  DialogContent,
  DialogTitle,
  List,
  ListItemButton,
  Stack,
  TextField,
  Typography,
} from '@mui/material';
import { useDocumentosQuery, useUploadDocumento } from '@/hooks/use-documentos';
import { ESTADO_OCR_LABELS } from '@/types/labels';
import { formatBytes } from '@/lib/format';

const ACCEPTED_FILE_TYPES =
  '.pdf,.doc,.docx,.jpg,.jpeg,.png,.webp';

function UploadDialog({
  expedienteId,
  open,
  onClose,
}: {
  expedienteId: string;
  open: boolean;
  onClose: () => void;
}) {
  const upload = useUploadDocumento(expedienteId);
  const [nombre, setNombre] = useState('');
  const [categoria, setCategoria] = useState('');
  const [file, setFile] = useState<File | null>(null);
  const [errorMessage, setErrorMessage] = useState<string | null>(null);

  const reset = () => {
    setNombre('');
    setCategoria('');
    setFile(null);
    setErrorMessage(null);
  };

  const handleClose = () => {
    reset();
    onClose();
  };

  return (
    <Dialog open={open} onClose={handleClose} fullWidth maxWidth="xs">
      <DialogTitle>Subir documento</DialogTitle>
      <DialogContent sx={{ display: 'grid', gap: 2, pt: 1 }}>
        <TextField
          fullWidth
          label="Nombre"
          value={nombre}
          onChange={(e) => setNombre(e.target.value)}
        />
        <TextField
          fullWidth
          label="Categoría (opcional)"
          value={categoria}
          onChange={(e) => setCategoria(e.target.value)}
        />
        <Button component="label" variant="outlined">
          {file ? file.name : 'Elegir archivo'}
          <input
            type="file"
            hidden
            accept={ACCEPTED_FILE_TYPES}
            onChange={(e) => setFile(e.target.files?.[0] ?? null)}
          />
        </Button>
        <Typography variant="caption" color="text.secondary">
          PDF, Word o imágenes (jpg, png, webp). Máximo 25 MB.
        </Typography>
        {errorMessage && <Alert severity="error">{errorMessage}</Alert>}
      </DialogContent>
      <DialogActions>
        <Button onClick={handleClose}>Cancelar</Button>
        <Button
          variant="contained"
          disabled={!nombre.trim() || !file || upload.isPending}
          onClick={async () => {
            if (!file) return;
            setErrorMessage(null);
            try {
              await upload.mutateAsync({
                nombre: nombre.trim(),
                categoria: categoria.trim() || undefined,
                file,
              });
              handleClose();
            } catch (error) {
              setErrorMessage(
                isAxiosError(error)
                  ? (error.response?.data?.message ?? 'No se pudo subir el documento.')
                  : 'No se pudo subir el documento.',
              );
            }
          }}
        >
          {upload.isPending ? 'Subiendo...' : 'Subir'}
        </Button>
      </DialogActions>
    </Dialog>
  );
}

export function DocumentosSection({
  expedienteId,
  canContribute,
}: {
  expedienteId: string;
  canContribute: boolean;
}) {
  const { data: documentos, isLoading } = useDocumentosQuery(expedienteId);
  const [dialogOpen, setDialogOpen] = useState(false);

  return (
    <Box sx={{ mt: 5 }}>
      <Stack
        direction="row"
        sx={{ mb: 2, justifyContent: 'space-between', alignItems: 'center' }}
      >
        <Typography variant="h6" sx={{ fontWeight: 600 }}>
          Documentos
        </Typography>
        {canContribute && (
          <Button size="small" onClick={() => setDialogOpen(true)}>
            + Subir documento
          </Button>
        )}
      </Stack>

      {isLoading && (
        <Typography color="text.secondary">Cargando documentos...</Typography>
      )}
      {documentos && documentos.length === 0 && (
        <Typography color="text.secondary">
          Todavía no hay documentos en este expediente.
        </Typography>
      )}
      {documentos && documentos.length > 0 && (
        <List sx={{ border: 1, borderColor: 'divider', borderRadius: 1, py: 0 }}>
          {documentos.map((documento) => {
            const ultima = documento.versiones.reduce(
              (max, v) => (v.version > (max?.version ?? 0) ? v : max),
              documento.versiones[0],
            );
            return (
              <ListItemButton
                key={documento.id}
                component={Link}
                href={`/documentos/${documento.id}`}
                divider
                sx={{ display: 'flex', justifyContent: 'space-between', gap: 2 }}
              >
                <Box>
                  <Typography sx={{ fontWeight: 500 }}>
                    {documento.nombre}
                  </Typography>
                  <Typography variant="caption" color="text.secondary">
                    {documento.categoria ? `${documento.categoria} · ` : ''}
                    v{ultima?.version} · {formatBytes(ultima?.tamanoBytes ?? 0)}
                  </Typography>
                </Box>
                {ultima && (
                  <Chip
                    label={ESTADO_OCR_LABELS[ultima.estadoOcr]}
                    size="small"
                    color={ultima.estadoOcr === 'COMPLETADO' ? 'success' : 'default'}
                  />
                )}
              </ListItemButton>
            );
          })}
        </List>
      )}

      <UploadDialog
        expedienteId={expedienteId}
        open={dialogOpen}
        onClose={() => setDialogOpen(false)}
      />
    </Box>
  );
}
