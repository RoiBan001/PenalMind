'use client';

import { use, useState } from 'react';
import { useRouter } from 'next/navigation';
import { Box, Button } from '@mui/material';
import AddOutlined from '@mui/icons-material/AddOutlined';
import {
  CargandoDetalle,
  ConfirmDialog,
  ErrorCarga,
  EstadoVacio,
  Etiqueta,
  ListaRegistros,
  PageHeader,
  Radicado,
  Seccion,
} from '@penalmind/ui';
import { useSession } from '@/hooks/use-session';
import { useClienteQuery, useDeleteCliente } from '@/hooks/use-clientes';
import { useExpedientesQuery } from '@/hooks/use-expedientes';
import { canDelete, canWrite } from '@/lib/permissions';
import { mensajeError, TONO_ESTADO_CLIENTE, TONO_ESTADO_EXPEDIENTE } from '@/lib/estados';
import { ClienteFicha } from '@/components/clientes/cliente-ficha';
import { ESTADO_CLIENTE_LABELS, ESTADO_EXPEDIENTE_LABELS, ETAPA_PROCESAL_LABELS } from '@/types/labels';

export default function ClienteDetallePage({
  params,
}: {
  params: Promise<{ id: string }>;
}) {
  const { id } = use(params);
  const router = useRouter();
  const { roles } = useSession();
  const { data: cliente, isLoading, isError, refetch } = useClienteQuery(id);
  const { data: expedientes } = useExpedientesQuery(id);
  const deleteCliente = useDeleteCliente();
  const [confirmar, setConfirmar] = useState(false);
  const [errorEliminar, setErrorEliminar] = useState<string | null>(null);

  if (isLoading) return <CargandoDetalle etiqueta="Cargando cliente…" />;
  if (isError || !cliente) {
    return (
      <ErrorCarga
        titulo="No se pudo abrir el cliente."
        descripcion="Puede que no exista o que no tengas acceso."
        onReintentar={() => refetch()}
      />
    );
  }

  const nombre = `${cliente.nombres} ${cliente.apellidos}`;
  const cantidad = expedientes?.length ?? 0;

  return (
    <Box>
      <PageHeader
        migas={[{ label: 'Clientes', href: '/clientes' }, { label: nombre }]}
        titulo={nombre}
        acciones={
          <>
            {canWrite(roles) && (
              <Button href={`/clientes/${id}/editar`} variant="outlined">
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
        <Box sx={{ mt: 1 }}>
          <Etiqueta tono={TONO_ESTADO_CLIENTE[cliente.estado]}>{ESTADO_CLIENTE_LABELS[cliente.estado]}</Etiqueta>
        </Box>
      </PageHeader>

      <ClienteFicha cliente={cliente} />

      <Seccion
        id="expedientes"
        titulo="Expedientes"
        acciones={
          canWrite(roles) && (
            <Button href={`/expedientes/nuevo?clienteId=${id}`} startIcon={<AddOutlined />}>
              Nuevo expediente
            </Button>
          )
        }
      >
        {expedientes && expedientes.length === 0 && (
          <EstadoVacio
            compacto
            titulo="Este cliente aún no tiene expedientes"
            accion={
              canWrite(roles) && (
                <Button href={`/expedientes/nuevo?clienteId=${id}`} variant="outlined">
                  Abrir expediente
                </Button>
              )
            }
          />
        )}
        {expedientes && expedientes.length > 0 && (
          <ListaRegistros
            etiqueta={`Expedientes de ${nombre}`}
            registros={expedientes.map((e) => ({
              clave: e.id,
              href: `/expedientes/${e.id}`,
              titulo: e.delito || 'Delito sin registrar',
              detalle: (
                <>
                  <Radicado valor={e.numeroRadicado} tamano="sm" />, {ETAPA_PROCESAL_LABELS[e.etapaProcesal].toLowerCase()}
                </>
              ),
              extra: <Etiqueta tono={TONO_ESTADO_EXPEDIENTE[e.estado]}>{ESTADO_EXPEDIENTE_LABELS[e.estado]}</Etiqueta>,
            }))}
          />
        )}
      </Seccion>

      <ConfirmDialog
        open={confirmar}
        titulo={`¿Eliminar a ${nombre}?`}
        descripcion={
          cantidad > 0
            ? `Tiene ${cantidad} ${cantidad === 1 ? 'expediente' : 'expedientes'} asociados. Esta acción no se puede deshacer.`
            : 'Esta acción no se puede deshacer.'
        }
        etiquetaConfirmar="Eliminar cliente"
        cargando={deleteCliente.isPending}
        error={errorEliminar}
        onCerrar={() => {
          setConfirmar(false);
          setErrorEliminar(null);
        }}
        onConfirmar={async () => {
          setErrorEliminar(null);
          try {
            await deleteCliente.mutateAsync(id);
            router.push('/clientes');
          } catch (error) {
            setErrorEliminar(mensajeError(error, 'No se pudo eliminar el cliente.'));
          }
        }}
      />
    </Box>
  );
}
