'use client';

import { Button } from '@mui/material';
import { Etiqueta } from '@penalmind/ui';
import { useAllDocumentosQuery } from '@/hooks/use-documentos';
import { TONO_ESTADO_OCR } from '@/lib/estados';
import { Listado } from '@/components/common/listado';
import { ESTADO_OCR_LABELS } from '@/types/labels';
import type { Documento } from '@/types/documento';

const ultimaVersion = (d: Documento) =>
  d.versiones.reduce((max, v) => (v.version > (max?.version ?? 0) ? v : max), d.versiones[0]);

const cliente = (d: Documento) =>
  d.expediente?.cliente ? `${d.expediente.cliente.nombres} ${d.expediente.cliente.apellidos}` : '—';

export default function DocumentosPage() {
  const { data: documentos, isLoading, isError, refetch } = useAllDocumentosQuery();

  return (
    <Listado
      titulo="Documentos"
      descripcion="Piezas procesales de todos tus expedientes. Para subir uno nuevo, ábrelo desde su expediente."
      datos={documentos}
      cargando={isLoading}
      error={isError}
      onReintentar={() => refetch()}
      obtenerClave={(d) => d.id}
      obtenerHref={(d) => `/documentos/${d.id}`}
      textoBusqueda={(d) => `${d.nombre} ${d.categoria ?? ''} ${cliente(d)}`}
      etiquetaBusqueda="Filtrar por nombre, categoría o cliente"
      vacio={{
        titulo: 'Aún no hay documentos',
        descripcion: 'Los documentos se suben desde cada expediente; su texto se extrae para el análisis con IA.',
        accion: (
          <Button href="/expedientes" variant="contained">
            Ir a expedientes
          </Button>
        ),
      }}
      columnas={[
        { clave: 'nombre', encabezado: 'Nombre', principal: true, celda: (d) => d.nombre },
        { clave: 'cliente', encabezado: 'Cliente', esencial: true, celda: cliente },
        { clave: 'categoria', encabezado: 'Categoría', celda: (d) => d.categoria || '—' },
        { clave: 'versiones', encabezado: 'Versiones', numerica: true, alinear: 'right', celda: (d) => d.versiones.length },
        {
          clave: 'ocr',
          encabezado: 'Texto',
          esencial: true,
          celda: (d) => {
            const ultima = ultimaVersion(d);
            return ultima ? (
              <Etiqueta tono={TONO_ESTADO_OCR[ultima.estadoOcr]}>{ESTADO_OCR_LABELS[ultima.estadoOcr]}</Etiqueta>
            ) : (
              '—'
            );
          },
        },
      ]}
    />
  );
}
