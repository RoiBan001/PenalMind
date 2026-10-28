'use client';

import { Radicado } from '@penalmind/ui';
import { useExpedientesQuery } from '@/hooks/use-expedientes';
import { Listado } from '@/components/common/listado';
import { ETAPA_PROCESAL_LABELS } from '@/types/labels';
import type { Expediente } from '@/types/expediente';

const cliente = (e: Expediente) =>
  e.cliente ? `${e.cliente.nombres} ${e.cliente.apellidos}` : 'Sin cliente';

export default function ChatIaPage() {
  const { data: expedientes, isLoading, isError, refetch } = useExpedientesQuery();

  return (
    <Listado
      titulo="Chat IA"
      descripcion="Elige un expediente para conversar con Claude sobre el caso: usa los datos del cliente, los documentos y la jurisprudencia colombiana relacionada."
      datos={expedientes}
      cargando={isLoading}
      error={isError}
      onReintentar={() => refetch()}
      obtenerClave={(e) => e.id}
      obtenerHref={(e) => `/ia/${e.id}`}
      textoBusqueda={(e) => `${cliente(e)} ${e.numeroRadicado ?? ''} ${e.delito ?? ''}`}
      etiquetaBusqueda="Buscar expediente por cliente, radicado o delito"
      vacio={{
        titulo: 'No tienes expedientes para consultar',
        descripcion: 'El chat trabaja sobre un expediente concreto. Crea uno o pide que te lo compartan.',
      }}
      columnas={[
        { clave: 'cliente', encabezado: 'Expediente', principal: true, celda: cliente },
        {
          clave: 'radicado',
          encabezado: 'Radicado',
          esencial: true,
          numerica: true,
          celda: (e) => <Radicado valor={e.numeroRadicado} tamano="sm" />,
        },
        { clave: 'delito', encabezado: 'Delito', esencial: true, celda: (e) => e.delito || '—' },
        { clave: 'etapa', encabezado: 'Etapa', celda: (e) => ETAPA_PROCESAL_LABELS[e.etapaProcesal] },
      ]}
    />
  );
}
