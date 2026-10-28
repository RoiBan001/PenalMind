'use client';

import { Button } from '@mui/material';
import AddOutlined from '@mui/icons-material/AddOutlined';
import { Etiqueta, formatFecha } from '@penalmind/ui';
import { useSession } from '@/hooks/use-session';
import { useReportesQuery } from '@/hooks/use-reportes';
import { canWrite } from '@/lib/permissions';
import { TONO_ESTADO_REPORTE } from '@/lib/estados';
import { Listado } from '@/components/common/listado';
import { ESTADO_REPORTE_LABELS, TIPO_REPORTE_LABELS } from '@/types/labels';
import type { Reporte } from '@/types/reporte';

const cliente = (r: Reporte) =>
  r.expediente?.cliente ? `${r.expediente.cliente.nombres} ${r.expediente.cliente.apellidos}` : '—';

export default function ReportesPage() {
  const { roles } = useSession();
  const { data: reportes, isLoading, isError, refetch } = useReportesQuery();
  const nuevo = canWrite(roles) && (
    <Button href="/reportes/nuevo" variant="contained" startIcon={<AddOutlined />}>
      Nuevo reporte
    </Button>
  );

  return (
    <Listado
      titulo="Reportes"
      descripcion="Informes de seguimiento, periciales y de audiencia."
      acciones={nuevo}
      datos={reportes}
      cargando={isLoading}
      error={isError}
      onReintentar={() => refetch()}
      obtenerClave={(r) => r.id}
      obtenerHref={(r) => `/reportes/${r.id}`}
      textoBusqueda={(r) => `${r.titulo} ${cliente(r)} ${TIPO_REPORTE_LABELS[r.tipo]}`}
      etiquetaBusqueda="Filtrar por título, cliente o tipo"
      vacio={{
        titulo: 'Aún no hay reportes',
        descripcion: 'Crea un reporte desde aquí o desde el expediente al que pertenece.',
        accion: nuevo,
      }}
      columnas={[
        { clave: 'titulo', encabezado: 'Título', principal: true, celda: (r) => r.titulo },
        { clave: 'cliente', encabezado: 'Cliente', esencial: true, celda: cliente },
        { clave: 'tipo', encabezado: 'Tipo', esencial: true, celda: (r) => TIPO_REPORTE_LABELS[r.tipo] },
        { clave: 'fecha', encabezado: 'Actualizado', numerica: true, celda: (r) => formatFecha(r.updatedAt) },
        {
          clave: 'estado',
          encabezado: 'Estado',
          esencial: true,
          celda: (r) => <Etiqueta tono={TONO_ESTADO_REPORTE[r.estado]}>{ESTADO_REPORTE_LABELS[r.estado]}</Etiqueta>,
        },
      ]}
    />
  );
}
