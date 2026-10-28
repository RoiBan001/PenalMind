'use client';

import { Button } from '@mui/material';
import AddOutlined from '@mui/icons-material/AddOutlined';
import { Etiqueta } from '@penalmind/ui';
import { useSession } from '@/hooks/use-session';
import { useClientesQuery } from '@/hooks/use-clientes';
import { canWrite } from '@/lib/permissions';
import { TONO_ESTADO_CLIENTE } from '@/lib/estados';
import { Listado } from '@/components/common/listado';
import { ESTADO_CLIENTE_LABELS } from '@/types/labels';

export default function ClientesPage() {
  const { roles } = useSession();
  const { data: clientes, isLoading, isError, refetch } = useClientesQuery();
  const nuevo = canWrite(roles) && (
    <Button href="/clientes/nuevo" variant="contained" startIcon={<AddOutlined />}>
      Nuevo cliente
    </Button>
  );

  return (
    <Listado
      titulo="Clientes"
      descripcion="Personas a las que representa la firma."
      acciones={nuevo}
      datos={clientes}
      cargando={isLoading}
      error={isError}
      onReintentar={() => refetch()}
      obtenerClave={(c) => c.id}
      obtenerHref={(c) => `/clientes/${c.id}`}
      textoBusqueda={(c) => `${c.nombres} ${c.apellidos} ${c.numeroDocumento} ${c.ciudad ?? ''}`}
      etiquetaBusqueda="Filtrar por nombre, documento o ciudad"
      vacio={{
        titulo: 'Aún no hay clientes',
        descripcion: 'Registra a tu primer cliente para abrirle expedientes.',
        accion: nuevo,
      }}
      columnas={[
        { clave: 'nombre', encabezado: 'Nombre', principal: true, celda: (c) => `${c.nombres} ${c.apellidos}` },
        {
          clave: 'documento',
          encabezado: 'Documento',
          esencial: true,
          numerica: true,
          celda: (c) => `${c.tipoDocumento} ${c.numeroDocumento}`,
        },
        { clave: 'ciudad', encabezado: 'Ciudad', esencial: true, celda: (c) => c.ciudad || '—' },
        { clave: 'telefono', encabezado: 'Teléfono', numerica: true, celda: (c) => c.telefono || '—' },
        {
          clave: 'estado',
          encabezado: 'Estado',
          celda: (c) => <Etiqueta tono={TONO_ESTADO_CLIENTE[c.estado]}>{ESTADO_CLIENTE_LABELS[c.estado]}</Etiqueta>,
        },
      ]}
    />
  );
}
