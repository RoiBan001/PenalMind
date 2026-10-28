'use client';

import { useRef, useState } from 'react';
import {
  Alert,
  Button,
  Dialog,
  DialogActions,
  DialogContent,
  DialogTitle,
  TextField,
  Typography,
} from '@mui/material';
import UploadFileOutlined from '@mui/icons-material/UploadFileOutlined';
import { CargandoLista, EstadoVacio, Etiqueta, ListaRegistros, Seccion } from '@penalmind/ui';
import { useDocumentosQuery, useUploadDocumento } from '@/hooks/use-documentos';
import { ESTADO_OCR_LABELS } from '@/types/labels';
import { formatBytes } from '@/lib/format';
import { mensajeError, TONO_ESTADO_OCR } from '@/lib/estados';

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
  const archivoRef = useRef<HTMLInputElement>(null);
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
    <Dialog open={open} onClose={upload.isPending ? undefined : handleClose} fullWidth maxWidth="xs">
      <DialogTitle>Subir documento</DialogTitle>
      <DialogContent sx={{ display: 'grid', gap: 2, pt: '8px !important' }}>
        <TextField
          fullWidth
          required
          label="Nombre"
          placeholder="Escrito de acusación…"
          autoComplete="off"
          value={nombre}
          onChange={(e) => setNombre(e.target.value)}
        />
        <TextField
          fullWidth
          label="Categoría"
          placeholder="Pruebas, Fiscalía, Defensa…"
          autoComplete="off"
          value={categoria}
          onChange={(e) => setCategoria(e.target.value)}
        />
        <input
          ref={archivoRef}
          type="file"
          hidden
          accept={ACCEPTED_FILE_TYPES}
          onChange={(e) => setFile(e.target.files?.[0] ?? null)}
        />
        <Button variant="outlined" startIcon={<UploadFileOutlined />} onClick={() => archivoRef.current?.click()}>
          {file ? file.name : 'Elegir archivo'}
        </Button>
        <Typography variant="caption" color="text.secondary">
          PDF, Word o imágenes (jpg, png, webp), hasta 25&nbsp;MB. El texto se extrae automáticamente para el análisis con IA.
        </Typography>
        {errorMessage && <Alert severity="error">{errorMessage}</Alert>}
      </DialogContent>
      <DialogActions sx={{ px: 3, pb: 2.5 }}>
        <Button variant="outlined" onClick={handleClose} disabled={upload.isPending}>
          Cancelar
        </Button>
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
              setErrorMessage(mensajeError(error, 'No se pudo subir el documento. Revisa el tamaño y el formato del archivo.'));
            }
          }}
        >
          {upload.isPending ? 'Subiendo…' : 'Subir documento'}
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
    <Seccion
      id="documentos"
      titulo="Documentos"
      acciones={
        canContribute && (
          <Button startIcon={<UploadFileOutlined />} onClick={() => setDialogOpen(true)}>
            Subir documento
          </Button>
        )
      }
    >
      {isLoading && <CargandoLista filas={3} etiqueta="Cargando documentos…" />}
      {documentos && documentos.length === 0 && (
        <EstadoVacio
          compacto
          titulo="Este expediente aún no tiene documentos"
          descripcion="Sube la denuncia, el escrito de acusación o cualquier pieza procesal. El texto se extrae para el análisis con IA."
          accion={
            canContribute && (
              <Button variant="contained" onClick={() => setDialogOpen(true)}>
                Subir documento
              </Button>
            )
          }
        />
      )}
      {documentos && documentos.length > 0 && (
        <ListaRegistros
          etiqueta="Documentos del expediente"
          registros={documentos.map((documento) => {
            const ultima = documento.versiones.reduce(
              (max, v) => (v.version > (max?.version ?? 0) ? v : max),
              documento.versiones[0],
            );
            return {
              clave: documento.id,
              href: `/documentos/${documento.id}`,
              titulo: documento.nombre,
              detalle: [documento.categoria, ultima && `Versión ${ultima.version}`, ultima && formatBytes(ultima.tamanoBytes)]
                .filter(Boolean)
                .join(', '),
              extra: ultima && (
                <Etiqueta tono={TONO_ESTADO_OCR[ultima.estadoOcr]}>{ESTADO_OCR_LABELS[ultima.estadoOcr]}</Etiqueta>
              ),
            };
          })}
        />
      )}

      <UploadDialog
        expedienteId={expedienteId}
        open={dialogOpen}
        onClose={() => setDialogOpen(false)}
      />
    </Seccion>
  );
}
