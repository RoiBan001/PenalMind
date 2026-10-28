'use client';

import { Button } from '@mui/material';
import { Etiqueta } from '@penalmind/ui';
import { ROLE_LABELS } from '@/types/role';
import { useUsuariosQuery } from '@/hooks/use-usuarios';
import { Listado } from '@/components/common/listado';

export default function UsuariosPage() {
  const { data: usuarios, isLoading, isError, refetch } = useUsuariosQuery();

  return (
    <Listado
      titulo="Usuarios"
      descripcion="Cuentas de acceso a PenalMind. Para crear una, vincúlala desde la ficha de la persona."
      datos={usuarios}
      cargando={isLoading}
      error={isError}
      onReintentar={() => refetch()}
      obtenerClave={(u) => u.id}
      obtenerHref={(u) => `/usuarios/${u.id}`}
      textoBusqueda={(u) => `${u.username} ${u.persona ? `${u.persona.nombre} ${u.persona.apellido}` : ''}`}
      etiquetaBusqueda="Filtrar por usuario o persona"
      vacio={{
        titulo: 'Aún no hay cuentas de usuario',
        descripcion: 'Ve a Personas y vincula una cuenta de acceso.',
        accion: (
          <Button href="/personas" variant="contained">
            Ir a personas
          </Button>
        ),
      }}
      columnas={[
        {
          clave: 'usuario',
          encabezado: 'Usuario',
          principal: true,
          celda: (u) => (
            <span translate="no">{u.username}</span>
          ),
        },
        {
          clave: 'persona',
          encabezado: 'Persona',
          esencial: true,
          celda: (u) => (u.persona ? `${u.persona.nombre} ${u.persona.apellido}` : '—'),
        },
        { clave: 'rol', encabezado: 'Rol', esencial: true, celda: (u) => (u.persona ? ROLE_LABELS[u.persona.rol] : '—') },
        {
          clave: 'estado',
          encabezado: 'Estado',
          celda: (u) => <Etiqueta tono={u.enabled ? 'exito' : 'neutro'}>{u.enabled ? 'Activa' : 'Desactivada'}</Etiqueta>,
        },
      ]}
    />
  );
}
