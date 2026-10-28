'use client';

import { useMemo } from 'react';
import { Box, Button } from '@mui/material';
import AddOutlined from '@mui/icons-material/AddOutlined';
import ForumOutlined from '@mui/icons-material/ForumOutlined';
import GavelOutlined from '@mui/icons-material/GavelOutlined';
import {
  BadgePlazo,
  CargandoLista,
  ErrorCarga,
  EstadoVacio,
  Etiqueta,
  formatFechaConDia,
  formatFechaHora,
  ListaRegistros,
  PageHeader,
  Radicado,
  Seccion,
} from '@penalmind/ui';
import { useSession } from '@/hooks/use-session';
import { useExpedientesQuery } from '@/hooks/use-expedientes';
import { useProximasAudiencias } from '@/hooks/use-actuaciones';
import { canWrite } from '@/lib/permissions';
import { TONO_ESTADO_EXPEDIENTE } from '@/lib/estados';
import { EstadoExpediente, type Expediente } from '@/types/expediente';
import { ESTADO_EXPEDIENTE_LABELS, ETAPA_PROCESAL_LABELS } from '@/types/labels';

const nombreCliente = (e: Expediente) =>
  e.cliente ? `${e.cliente.nombres} ${e.cliente.apellidos}` : 'Expediente sin cliente';

function saludo() {
  const hora = new Date().getHours();
  return hora < 12 ? 'Buenos días' : hora < 19 ? 'Buenas tardes' : 'Buenas noches';
}

export default function InicioPage() {
  const { user, roles } = useSession();
  const { data: expedientes, isLoading, isError, refetch } = useExpedientesQuery();
  const activos = useMemo(
    () => (expedientes ?? []).filter((e) => e.estado === EstadoExpediente.ACTIVO),
    [expedientes],
  );
  const { porExpediente, cargando: cargandoAudiencias } = useProximasAudiencias(activos.map((e) => e.id));

  const audiencias = activos
    .map((e) => ({ expediente: e, audiencia: porExpediente.get(e.id) }))
    .filter((x): x is { expediente: Expediente; audiencia: NonNullable<typeof x.audiencia> } => Boolean(x.audiencia))
    .sort((a, b) => a.audiencia.fecha.localeCompare(b.audiencia.fecha));

  const recientes = [...(expedientes ?? [])]
    .sort((a, b) => b.updatedAt.localeCompare(a.updatedAt))
    .slice(0, 5);

  const nombre = user?.name?.split(' ')[0];

  return (
    <Box>
      <PageHeader
        titulo={nombre ? `${saludo()}, ${nombre}` : 'Inicio'}
        descripcion={
          expedientes
            ? `Tienes ${activos.length} ${activos.length === 1 ? 'expediente activo' : 'expedientes activos'}${
                audiencias.length ? ` y ${audiencias.length} ${audiencias.length === 1 ? 'audiencia programada' : 'audiencias programadas'}` : ''
              }.`
            : undefined
        }
        acciones={
          <>
            {canWrite(roles) && (
              <Button href="/expedientes/nuevo" variant="contained" startIcon={<AddOutlined />}>
                Nuevo expediente
              </Button>
            )}
            <Button href="/jurisprudencia" variant="outlined" startIcon={<GavelOutlined />}>
              Consultar jurisprudencia
            </Button>
            <Button href="/ia" variant="outlined" startIcon={<ForumOutlined />}>
              Chat IA
            </Button>
          </>
        }
      />

      {isError && <ErrorCarga titulo="No se pudo cargar tu resumen." onReintentar={() => refetch()} />}

      <Seccion id="audiencias" titulo="Próximas audiencias">
        {(isLoading || cargandoAudiencias) && <CargandoLista filas={3} etiqueta="Cargando audiencias…" />}
        {!isLoading && !cargandoAudiencias && audiencias.length === 0 && (
          <EstadoVacio
            compacto
            titulo="No hay audiencias programadas"
            descripcion="Las audiencias que registres como actuación con fecha futura aparecerán aquí, ordenadas por cercanía."
          />
        )}
        {audiencias.length > 0 && (
          <ListaRegistros
            etiqueta="Próximas audiencias"
            registros={audiencias.map(({ expediente, audiencia }) => ({
              clave: audiencia.id,
              href: `/expedientes/${expediente.id}`,
              titulo: nombreCliente(expediente),
              detalle: (
                <>
                  <time dateTime={audiencia.fecha}>{formatFechaConDia(audiencia.fecha)}</time>
                  {expediente.numeroRadicado && (
                    <>
                      {', '}
                      <Radicado valor={expediente.numeroRadicado} tamano="sm" />
                    </>
                  )}
                </>
              ),
              extra: <BadgePlazo fecha={audiencia.fecha} />,
            }))}
          />
        )}
      </Seccion>

      <Seccion
        id="recientes"
        titulo="Movimiento reciente"
        acciones={
          expedientes && expedientes.length > 0 && <Button href="/expedientes">Ver todos los expedientes</Button>
        }
      >
        {isLoading && <CargandoLista filas={4} etiqueta="Cargando expedientes…" />}
        {expedientes && expedientes.length === 0 && (
          <EstadoVacio
            titulo="Aún no tienes expedientes"
            descripcion="Crea tu primer expediente para registrar actuaciones, subir documentos y analizarlo con IA."
            accion={
              canWrite(roles) && (
                <Button href="/expedientes/nuevo" variant="contained">
                  Crear expediente
                </Button>
              )
            }
          />
        )}
        {recientes.length > 0 && (
          <ListaRegistros
            etiqueta="Expedientes con movimiento reciente"
            registros={recientes.map((e) => ({
              clave: e.id,
              href: `/expedientes/${e.id}`,
              titulo: nombreCliente(e),
              detalle: `${e.delito || 'Delito sin registrar'}, ${ETAPA_PROCESAL_LABELS[e.etapaProcesal].toLowerCase()}. Actualizado ${formatFechaHora(e.updatedAt)}`,
              extra: <Etiqueta tono={TONO_ESTADO_EXPEDIENTE[e.estado]}>{ESTADO_EXPEDIENTE_LABELS[e.estado]}</Etiqueta>,
            }))}
          />
        )}
      </Seccion>
    </Box>
  );
}
