'use client';

import { Button } from '@mui/material';
import AddOutlined from '@mui/icons-material/AddOutlined';
import { Etiqueta } from '@penalmind/ui';
import { ROLE_LABELS } from '@/types/role';
import { usePersonasQuery } from '@/hooks/use-personas';
import { Listado } from '@/components/common/listado';

export default function PersonasPage() {
  const { data: personas, isLoading, isError, refetch } = usePersonasQuery();
  const nueva = (
    <Button href="/personas/nuevo" variant="contained" startIcon={<AddOutlined />}>
      Nueva persona
    </Button>
  );

  return (
    <Listado
      titulo="Personas"
      descripcion="Equipo de la firma: abogados, asistentes y administradores, con o sin cuenta de acceso."
      acciones={nueva}
      datos={personas}
      cargando={isLoading}
      error={isError}
      onReintentar={() => refetch()}
      obtenerClave={(p) => p.id}
      obtenerHref={(p) => `/personas/${p.id}`}
      textoBusqueda={(p) => `${p.nombre} ${p.apellido} ${p.correo} ${ROLE_LABELS[p.rol]}`}
      etiquetaBusqueda="Filtrar por nombre, correo o rol"
      vacio={{ titulo: 'Aún no hay personas registradas', accion: nueva }}
      columnas={[
        { clave: 'nombre', encabezado: 'Nombre', principal: true, celda: (p) => `${p.nombre} ${p.apellido}` },
        { clave: 'correo', encabezado: 'Correo', esencial: true, celda: (p) => p.correo },
        { clave: 'telefono', encabezado: 'Teléfono', numerica: true, celda: (p) => p.telefono || '—' },
        { clave: 'rol', encabezado: 'Rol', esencial: true, celda: (p) => <Etiqueta tono="neutro">{ROLE_LABELS[p.rol]}</Etiqueta> },
        {
          clave: 'cuenta',
          encabezado: 'Cuenta',
          celda: (p) => (
            <Etiqueta tono={p.usuario ? 'exito' : 'neutro'}>{p.usuario ? 'Con cuenta' : 'Sin cuenta'}</Etiqueta>
          ),
        },
      ]}
    />
  );
}
