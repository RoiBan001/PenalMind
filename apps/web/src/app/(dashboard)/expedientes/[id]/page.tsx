'use client';

import { use, useState } from 'react';
import { useRouter } from 'next/navigation';
import { Box, Button } from '@mui/material';
import AddOutlined from '@mui/icons-material/AddOutlined';
import {
  CargandoDetalle,
  Caratula,
  ConfirmDialog,
  ErrorCarga,
  EstadoVacio,
  Etiqueta,
  ListaRegistros,
  Radicado,
  Seccion,
} from '@penalmind/ui';
import { useSession } from '@/hooks/use-session';
import { useDeleteExpediente, useExpedienteQuery } from '@/hooks/use-expedientes';
import { useReportesQuery } from '@/hooks/use-reportes';
import { proximaAudiencia, useActuacionesQuery } from '@/hooks/use-actuaciones';
import { canDelete, canWrite } from '@/lib/permissions';
import { mensajeError, TONO_ESTADO_EXPEDIENTE, TONO_ESTADO_REPORTE } from '@/lib/estados';
import { ExpedienteFicha } from '@/components/expedientes/expediente-ficha';
import { ActuacionesSection } from '@/components/expedientes/actuaciones-section';
import { AnalisisIaSection } from '@/components/expedientes/analisis-ia-section';
import { DocumentosSection } from '@/components/documentos/documentos-section';
import {
  ESTADO_EXPEDIENTE_LABELS,
  ESTADO_REPORTE_LABELS,
  ETAPA_PROCESAL_LABELS,
  TIPO_REPORTE_LABELS,
} from '@/types/labels';

export default function ExpedienteDetallePage({
  params,
}: {
  params: Promise<{ id: string }>;
}) {
  const { id } = use(params);
  const router = useRouter();
  const { roles } = useSession();
  const { data: expediente, isLoading, isError, refetch } = useExpedienteQuery(id);
  const { data: reportes } = useReportesQuery(id);
  const { data: actuaciones } = useActuacionesQuery(id);
  const deleteExpediente = useDeleteExpediente();
  const [confirmar, setConfirmar] = useState(false);
  const [errorEliminar, setErrorEliminar] = useState<string | null>(null);

  if (isLoading) return <CargandoDetalle etiqueta="Cargando expediente…" />;
  if (isError || !expediente) {
    return (
      <ErrorCarga
        titulo="No se pudo abrir el expediente."
        descripcion="Puede que no exista o que no tengas acceso. Si crees que es un error, inténtalo de nuevo."
        onReintentar={() => refetch()}
      />
    );
  }

  const cliente = expediente.cliente
    ? `${expediente.cliente.nombres} ${expediente.cliente.apellidos}`
    : 'Expediente sin cliente';
  const audiencia = proximaAudiencia(actuaciones);
  const radicadoTexto = expediente.numeroRadicado ?? 'sin radicado';

  return (
    <Box>
      <Caratula
        migas={[{ label: 'Expedientes', href: '/expedientes' }, { label: cliente }]}
        titulo={cliente}
        radicado={<Radicado valor={expediente.numeroRadicado} tamano="lg" />}
        etiquetas={
          <>
            <Etiqueta tono={TONO_ESTADO_EXPEDIENTE[expediente.estado]}>
              {ESTADO_EXPEDIENTE_LABELS[expediente.estado]}
            </Etiqueta>
            <Etiqueta tono="neutro">{ETAPA_PROCESAL_LABELS[expediente.etapaProcesal]}</Etiqueta>
          </>
        }
        datos={[
          { label: 'Delito', valor: expediente.delito || '—' },
          {
            label: 'Responsable',
            valor: expediente.abogadoResponsable
              ? `${expediente.abogadoResponsable.nombre} ${expediente.abogadoResponsable.apellido}`
              : 'Sin asignar',
          },
        ]}
        acciones={
          <>
            {canWrite(roles) && (
              <Button href={`/expedientes/${id}/editar`} variant="outlined">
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
        plazo={audiencia ? { fecha: audiencia.fecha, descripcion: 'Próxima audiencia' } : null}
      />

      <ExpedienteFicha expediente={expediente} />

      <ActuacionesSection expedienteId={id} canContribute={canWrite(roles)} />

      <DocumentosSection expedienteId={id} canContribute={canWrite(roles)} />

      <AnalisisIaSection expedienteId={id} canContribute={canWrite(roles)} />

      <Seccion
        id="reportes"
        titulo="Reportes"
        acciones={
          canWrite(roles) && (
            <Button href={`/reportes/nuevo?expedienteId=${id}`} startIcon={<AddOutlined />}>
              Nuevo reporte
            </Button>
          )
        }
      >
        {reportes && reportes.length === 0 && (
          <EstadoVacio
            compacto
            titulo="Este expediente aún no tiene reportes"
            descripcion="Registra informes de seguimiento, periciales o de audiencia para el cliente."
          />
        )}
        {reportes && reportes.length > 0 && (
          <ListaRegistros
            etiqueta="Reportes del expediente"
            registros={reportes.map((r) => ({
              clave: r.id,
              href: `/reportes/${r.id}`,
              titulo: r.titulo,
              detalle: TIPO_REPORTE_LABELS[r.tipo],
              extra: <Etiqueta tono={TONO_ESTADO_REPORTE[r.estado]}>{ESTADO_REPORTE_LABELS[r.estado]}</Etiqueta>,
            }))}
          />
        )}
      </Seccion>

      <ConfirmDialog
        open={confirmar}
        titulo={`¿Eliminar el expediente ${radicadoTexto}?`}
        descripcion={`Se borrarán también sus actuaciones, documentos y reportes de ${cliente}. Esta acción no se puede deshacer.`}
        etiquetaConfirmar="Eliminar expediente"
        cargando={deleteExpediente.isPending}
        error={errorEliminar}
        onCerrar={() => {
          setConfirmar(false);
          setErrorEliminar(null);
        }}
        onConfirmar={async () => {
          setErrorEliminar(null);
          try {
            await deleteExpediente.mutateAsync(id);
            router.push('/expedientes');
          } catch (error) {
            setErrorEliminar(mensajeError(error, 'No se pudo eliminar el expediente.'));
          }
        }}
      />
    </Box>
  );
}
