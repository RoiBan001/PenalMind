'use client';

import { use, useRef, useState } from 'react';
import { useRouter } from 'next/navigation';
import { Alert, Box, Button, Typography } from '@mui/material';
import DownloadOutlined from '@mui/icons-material/DownloadOutlined';
import UploadFileOutlined from '@mui/icons-material/UploadFileOutlined';
import {
  CargandoDetalle,
  ConfirmDialog,
  ErrorCarga,
  EstadoVacio,
  Etiqueta,
  formatFechaHora,
  LecturaJuridica,
  PageHeader,
  Seccion,
  TablaResponsiva,
} from '@penalmind/ui';
import { useSession } from '@/hooks/use-session';
import {
  useDeleteDocumento,
  useDocumentoQuery,
  useUploadNuevaVersion,
} from '@/hooks/use-documentos';
import { getDownloadUrl } from '@/lib/api/documentos';
import { canDelete, canWrite } from '@/lib/permissions';
import { mensajeError, TONO_ESTADO_OCR } from '@/lib/estados';
import { ESTADO_OCR_LABELS } from '@/types/labels';
import { EstadoOcr, type DocumentoVersion } from '@/types/documento';
import { formatBytes } from '@/lib/format';

export default function DocumentoDetallePage({
  params,
}: {
  params: Promise<{ id: string }>;
}) {
  const { id } = use(params);
  const router = useRouter();
  const { roles } = useSession();
  const { data: documento, isLoading, isError, refetch } = useDocumentoQuery(id);
  const uploadVersion = useUploadNuevaVersion(id, documento?.expedienteId ?? '');
  const deleteDocumento = useDeleteDocumento(documento?.expedienteId ?? '');
  const fileInputRef = useRef<HTMLInputElement>(null);
  const [errorMessage, setErrorMessage] = useState<string | null>(null);
  const [descargando, setDescargando] = useState<string | null>(null);
  const [confirmar, setConfirmar] = useState(false);
  const [errorEliminar, setErrorEliminar] = useState<string | null>(null);

  if (isLoading) return <CargandoDetalle etiqueta="Cargando documento…" />;
  if (isError || !documento) {
    return (
      <ErrorCarga
        titulo="No se pudo abrir el documento."
        descripcion="Puede que no exista o que no tengas acceso al expediente."
        onReintentar={() => refetch()}
      />
    );
  }

  const versionesOrdenadas = [...documento.versiones].sort((a, b) => b.version - a.version);
  const ultima = versionesOrdenadas[0];
  const cliente = documento.expediente?.cliente
    ? `${documento.expediente.cliente.nombres} ${documento.expediente.cliente.apellidos}`
    : 'Expediente';

  const descargar = async (version: DocumentoVersion) => {
    setDescargando(version.id);
    setErrorMessage(null);
    try {
      const url = await getDownloadUrl(id, version.id);
      window.open(url, '_blank', 'noopener');
    } catch (error) {
      setErrorMessage(mensajeError(error, 'No se pudo generar el enlace de descarga. Inténtalo de nuevo.'));
    } finally {
      setDescargando(null);
    }
  };

  return (
    <Box>
      <PageHeader
        migas={[
          { label: 'Expedientes', href: '/expedientes' },
          { label: cliente, href: `/expedientes/${documento.expedienteId}` },
          { label: documento.nombre },
        ]}
        titulo={documento.nombre}
        descripcion={documento.categoria ? `Categoría: ${documento.categoria}` : undefined}
        acciones={
          <>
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
                      setErrorMessage(mensajeError(error, 'No se pudo subir la nueva versión. Revisa el tamaño y el formato.'));
                    }
                  }}
                />
                <Button
                  variant="outlined"
                  startIcon={<UploadFileOutlined />}
                  disabled={uploadVersion.isPending}
                  onClick={() => fileInputRef.current?.click()}
                >
                  {uploadVersion.isPending ? 'Subiendo…' : 'Subir nueva versión'}
                </Button>
              </>
            )}
            {canDelete(roles) && (
              <Button color="error" variant="outlined" onClick={() => setConfirmar(true)}>
                Eliminar
              </Button>
            )}
          </>
        }
      />

      {errorMessage && (
        <Alert severity="error" sx={{ mb: 3 }}>
          {errorMessage}
        </Alert>
      )}

      <Seccion id="versiones" titulo="Versiones">
        <TablaResponsiva
          etiqueta="Versiones del documento"
          filas={versionesOrdenadas}
          obtenerClave={(v) => v.id}
          columnas={[
            { clave: 'version', encabezado: 'Versión', principal: true, celda: (v) => `Versión ${v.version}` },
            {
              clave: 'archivo',
              encabezado: 'Archivo',
              esencial: true,
              celda: (v) => <Box component="span" sx={{ overflowWrap: 'anywhere' }}>{v.nombreOriginal}</Box>,
            },
            { clave: 'tamano', encabezado: 'Tamaño', numerica: true, alinear: 'right', celda: (v) => formatBytes(v.tamanoBytes) },
            {
              clave: 'subido',
              encabezado: 'Subido',
              esencial: true,
              celda: (v) => `${formatFechaHora(v.createdAt)}${v.subidoPorNombre ? `, ${v.subidoPorNombre}` : ''}`,
            },
            {
              clave: 'ocr',
              encabezado: 'Texto',
              esencial: true,
              celda: (v) => <Etiqueta tono={TONO_ESTADO_OCR[v.estadoOcr]}>{ESTADO_OCR_LABELS[v.estadoOcr]}</Etiqueta>,
            },
            {
              clave: 'acciones',
              encabezado: 'Acciones',
              esencial: true,
              celda: (v) => (
                <Button
                  size="small"
                  variant="outlined"
                  startIcon={<DownloadOutlined />}
                  disabled={descargando === v.id}
                  onClick={() => descargar(v)}
                  aria-label={`Descargar versión ${v.version}`}
                >
                  {descargando === v.id ? 'Generando…' : 'Descargar'}
                </Button>
              ),
            },
          ]}
        />
      </Seccion>

      <Seccion id="texto" titulo="Texto extraído">
        {ultima?.textoExtraido ? (
          <>
            <Typography variant="body2" color="text.secondary" sx={{ mb: 1.5 }}>
              De la versión {ultima.version}. Es el texto que usa el análisis con IA.
            </Typography>
            <LecturaJuridica preservarSaltos desplazable etiqueta="Texto extraído del documento">
              {ultima.textoExtraido}
            </LecturaJuridica>
          </>
        ) : (
          <EstadoVacio
            compacto
            titulo={
              ultima?.estadoOcr === EstadoOcr.PROCESANDO || ultima?.estadoOcr === EstadoOcr.PENDIENTE
                ? 'Extrayendo el texto…'
                : 'Este documento no tiene texto extraído'
            }
            descripcion={
              ultima?.estadoOcr === EstadoOcr.SIN_TEXTO
                ? 'Parece un escaneo sin texto reconocible. Sube una versión con mejor resolución.'
                : ultima?.estadoOcr === EstadoOcr.FALLIDO
                  ? 'La extracción falló. Sube una nueva versión para reintentarlo.'
                  : 'El texto aparecerá aquí en cuanto termine el reconocimiento.'
            }
          />
        )}
      </Seccion>

      <ConfirmDialog
        open={confirmar}
        titulo={`¿Eliminar “${documento.nombre}”?`}
        descripcion={`Se borrarán sus ${documento.versiones.length} ${documento.versiones.length === 1 ? 'versión' : 'versiones'} y el texto extraído. Esta acción no se puede deshacer.`}
        etiquetaConfirmar="Eliminar documento"
        cargando={deleteDocumento.isPending}
        error={errorEliminar}
        onCerrar={() => {
          setConfirmar(false);
          setErrorEliminar(null);
        }}
        onConfirmar={async () => {
          setErrorEliminar(null);
          try {
            await deleteDocumento.mutateAsync(id);
            router.push(`/expedientes/${documento.expedienteId}`);
          } catch (error) {
            setErrorEliminar(mensajeError(error, 'No se pudo eliminar el documento.'));
          }
        }}
      />
    </Box>
  );
}
