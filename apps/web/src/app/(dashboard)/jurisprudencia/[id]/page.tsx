'use client';

import { use, useState } from 'react';
import { useRouter } from 'next/navigation';
import { Alert, Box, Button, Link, Paper } from '@mui/material';
import DownloadOutlined from '@mui/icons-material/DownloadOutlined';
import OpenInNewOutlined from '@mui/icons-material/OpenInNewOutlined';
import {
  CargandoDetalle,
  ConfirmDialog,
  DatosLista,
  ErrorCarga,
  Etiqueta,
  formatFechaLarga,
  LecturaJuridica,
  ListaRegistros,
  PageHeader,
  Seccion,
} from '@penalmind/ui';
import { useSession } from '@/hooks/use-session';
import {
  useDeleteJurisprudencia,
  useHistorialJurisprudenciaQuery,
  useJurisprudenciaQuery,
} from '@/hooks/use-jurisprudencia';
import { getDownloadUrl } from '@/lib/api/jurisprudencia';
import { canDelete, canWrite } from '@/lib/permissions';
import { mensajeError } from '@/lib/estados';
import { FUENTE_JURISPRUDENCIA_LABELS, TIPO_JURISPRUDENCIA_LABELS } from '@/types/labels';

export default function JurisprudenciaDetallePage({
  params,
}: {
  params: Promise<{ id: string }>;
}) {
  const { id } = use(params);
  const router = useRouter();
  const { roles } = useSession();
  const { data: jurisprudencia, isLoading, isError, refetch } = useJurisprudenciaQuery(id);
  const { data: historial } = useHistorialJurisprudenciaQuery(id);
  const deleteJurisprudencia = useDeleteJurisprudencia();
  const [errorMessage, setErrorMessage] = useState<string | null>(null);
  const [downloading, setDownloading] = useState(false);
  const [confirmar, setConfirmar] = useState(false);
  const [errorEliminar, setErrorEliminar] = useState<string | null>(null);

  if (isLoading) return <CargandoDetalle etiqueta="Cargando jurisprudencia…" />;
  if (isError || !jurisprudencia) {
    return (
      <ErrorCarga
        titulo="No se pudo abrir la jurisprudencia."
        descripcion="Puede que se haya eliminado del acervo."
        onReintentar={() => refetch()}
      />
    );
  }

  const vigente = jurisprudencia.vigencia?.toLowerCase().startsWith('vigente');

  return (
    <Box>
      <PageHeader
        migas={[{ label: 'Jurisprudencia', href: '/jurisprudencia' }, { label: jurisprudencia.identificador }]}
        titulo={jurisprudencia.identificador}
        descripcion={[TIPO_JURISPRUDENCIA_LABELS[jurisprudencia.tipo], jurisprudencia.corporacion].filter(Boolean).join(', ')}
        acciones={
          <>
            {jurisprudencia.storageKey && (
              <Button
                variant="outlined"
                startIcon={<DownloadOutlined />}
                disabled={downloading}
                onClick={async () => {
                  setErrorMessage(null);
                  setDownloading(true);
                  try {
                    const url = await getDownloadUrl(id);
                    window.open(url, '_blank', 'noopener');
                  } catch {
                    setErrorMessage('No se pudo obtener el archivo. Inténtalo de nuevo.');
                  } finally {
                    setDownloading(false);
                  }
                }}
              >
                {downloading ? 'Generando…' : 'Descargar PDF'}
              </Button>
            )}
            {canWrite(roles) && (
              <Button href={`/jurisprudencia/${id}/editar`} variant="outlined">
                Editar
              </Button>
            )}
            {canDelete(roles) && (
              <Button color="error" variant="outlined" onClick={() => setConfirmar(true)}>
                Eliminar
              </Button>
            )}
          </>
        }
      >
        <Box sx={{ mt: 1, display: 'flex', gap: 1, flexWrap: 'wrap' }}>
          <Etiqueta tono="neutro">{FUENTE_JURISPRUDENCIA_LABELS[jurisprudencia.fuente]}</Etiqueta>
          {jurisprudencia.vigencia && (
            <Etiqueta tono={vigente ? 'exito' : 'error'}>{jurisprudencia.vigencia}</Etiqueta>
          )}
        </Box>
      </PageHeader>

      {errorMessage && (
        <Alert severity="error" sx={{ mb: 3 }}>
          {errorMessage}
        </Alert>
      )}

      <Paper variant="outlined" sx={{ p: { xs: 2.5, sm: 3 } }}>
        <DatosLista
          datos={[
            { label: 'Fecha', valor: jurisprudencia.fecha ? formatFechaLarga(jurisprudencia.fecha) : undefined },
            { label: 'Magistrado ponente', valor: jurisprudencia.magistradoPonente },
            { label: 'Tema', valor: jurisprudencia.tema, ancho: 'completo' },
            {
              label: 'Fuente oficial',
              ancho: 'completo',
              valor: jurisprudencia.fuenteUrl ? (
                <Link
                  href={jurisprudencia.fuenteUrl}
                  target="_blank"
                  rel="noopener noreferrer"
                  sx={{ display: 'inline-flex', gap: 0.5, alignItems: 'center', overflowWrap: 'anywhere' }}
                >
                  Abrir en la relatoría
                  <OpenInNewOutlined sx={{ fontSize: 16 }} aria-hidden />
                </Link>
              ) : undefined,
            },
          ]}
        />
      </Paper>

      {jurisprudencia.resumen && (
        <Seccion id="resumen" titulo="Resumen">
          <Paper variant="outlined" sx={{ p: { xs: 2, sm: 3 } }}>
            <LecturaJuridica preservarSaltos>{jurisprudencia.resumen}</LecturaJuridica>
          </Paper>
        </Seccion>
      )}

      {jurisprudencia.textoCompleto && (
        <Seccion id="texto" titulo="Texto completo">
          <LecturaJuridica preservarSaltos desplazable etiqueta="Texto completo de la providencia">
            {jurisprudencia.textoCompleto}
          </LecturaJuridica>
        </Seccion>
      )}

      {historial && historial.length > 0 && (
        <Seccion id="historial" titulo="Historial de cambios">
          <ListaRegistros
            etiqueta="Cambios detectados por la sincronización"
            registros={historial.map((cambio) => ({
              clave: cambio.id,
              titulo: cambio.descripcion,
              detalle: `Detectado el ${formatFechaLarga(cambio.detectadoEn)}`,
            }))}
          />
        </Seccion>
      )}

      <ConfirmDialog
        open={confirmar}
        titulo={`¿Eliminar ${jurisprudencia.identificador} del acervo?`}
        descripcion="Dejará de aparecer en búsquedas, en el chat y en los análisis con IA. Si proviene de una fuente oficial, la próxima sincronización puede volver a agregarla."
        etiquetaConfirmar="Eliminar jurisprudencia"
        cargando={deleteJurisprudencia.isPending}
        error={errorEliminar}
        onCerrar={() => {
          setConfirmar(false);
          setErrorEliminar(null);
        }}
        onConfirmar={async () => {
          setErrorEliminar(null);
          try {
            await deleteJurisprudencia.mutateAsync(id);
            router.push('/jurisprudencia');
          } catch (error) {
            setErrorEliminar(mensajeError(error, 'No se pudo eliminar la jurisprudencia.'));
          }
        }}
      />
    </Box>
  );
}
