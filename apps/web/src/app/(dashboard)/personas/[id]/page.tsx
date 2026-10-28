'use client';

import { use, useState } from 'react';
import { useRouter } from 'next/navigation';
import { Box, Button, Link, Paper, Typography } from '@mui/material';
import {
  CargandoDetalle,
  ConfirmDialog,
  DatosLista,
  ErrorCarga,
  EstadoVacio,
  Etiqueta,
  PageHeader,
  Seccion,
} from '@penalmind/ui';
import { usePersonaQuery, useDeletePersona } from '@/hooks/use-personas';
import { mensajeError } from '@/lib/estados';
import { ROLE_LABELS } from '@/types/role';

export default function PersonaDetallePage({
  params,
}: {
  params: Promise<{ id: string }>;
}) {
  const { id } = use(params);
  const router = useRouter();
  const { data: persona, isLoading, isError, refetch } = usePersonaQuery(id);
  const deletePersona = useDeletePersona();
  const [confirmar, setConfirmar] = useState(false);
  const [errorEliminar, setErrorEliminar] = useState<string | null>(null);

  if (isLoading) return <CargandoDetalle etiqueta="Cargando persona…" />;
  if (isError || !persona) {
    return <ErrorCarga titulo="No se pudo abrir la persona." onReintentar={() => refetch()} />;
  }

  const nombre = `${persona.nombre} ${persona.apellido}`;

  return (
    <Box>
      <PageHeader
        migas={[{ label: 'Personas', href: '/personas' }, { label: nombre }]}
        titulo={nombre}
        acciones={
          <>
            <Button href={`/personas/${id}/editar`} variant="outlined">
              Editar
            </Button>
            <Button color="error" variant="outlined" onClick={() => setConfirmar(true)}>
              Eliminar
            </Button>
          </>
        }
      >
        <Box sx={{ mt: 1 }}>
          <Etiqueta tono="neutro">{ROLE_LABELS[persona.rol]}</Etiqueta>
        </Box>
      </PageHeader>

      <Paper variant="outlined" sx={{ p: { xs: 2.5, sm: 3 } }}>
        <DatosLista
          datos={[
            { label: 'Correo', valor: <Link href={`mailto:${persona.correo}`}>{persona.correo}</Link> },
            {
              label: 'Teléfono',
              valor: persona.telefono ? <Link href={`tel:${persona.telefono}`}>{persona.telefono}</Link> : undefined,
            },
          ]}
        />
      </Paper>

      <Seccion id="cuenta" titulo="Cuenta de acceso">
        {persona.usuario ? (
          <Paper
            variant="outlined"
            sx={{
              p: { xs: 2, sm: 3 },
              display: 'flex',
              flexDirection: { xs: 'column', sm: 'row' },
              gap: 2,
              justifyContent: 'space-between',
              alignItems: { sm: 'center' },
            }}
          >
            <Box>
              <Typography sx={{ fontWeight: 500 }} translate="no">
                {persona.usuario.username}
              </Typography>
              <Box sx={{ mt: 0.75 }}>
                <Etiqueta tono={persona.usuario.enabled ? 'exito' : 'neutro'}>
                  {persona.usuario.enabled ? 'Activa' : 'Desactivada'}
                </Etiqueta>
              </Box>
            </Box>
            <Button href={`/usuarios/${persona.usuario.id}`} variant="outlined">
              Gestionar cuenta
            </Button>
          </Paper>
        ) : (
          <EstadoVacio
            compacto
            titulo="Sin cuenta de acceso"
            descripcion="Esta persona aún no puede iniciar sesión en PenalMind."
            accion={
              <Button href={`/personas/${id}/vincular`} variant="contained">
                Vincular cuenta
              </Button>
            }
          />
        )}
      </Seccion>

      <ConfirmDialog
        open={confirmar}
        titulo={`¿Eliminar a ${nombre}?`}
        descripcion={
          persona.usuario
            ? 'También perderá su cuenta de acceso. Esta acción no se puede deshacer.'
            : 'Esta acción no se puede deshacer.'
        }
        etiquetaConfirmar="Eliminar persona"
        cargando={deletePersona.isPending}
        error={errorEliminar}
        onCerrar={() => {
          setConfirmar(false);
          setErrorEliminar(null);
        }}
        onConfirmar={async () => {
          setErrorEliminar(null);
          try {
            await deletePersona.mutateAsync(id);
            router.push('/personas');
          } catch (error) {
            setErrorEliminar(mensajeError(error, 'No se pudo eliminar la persona.'));
          }
        }}
      />
    </Box>
  );
}
