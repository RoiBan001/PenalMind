'use client';

import { useMemo, useState } from 'react';
import { Box, Button, Tab, Tabs } from '@mui/material';
import AddOutlined from '@mui/icons-material/AddOutlined';
import {
  BadgePlazo,
  CampoBusqueda,
  CargandoLista,
  EstadoVacio,
  ErrorCarga,
  Etiqueta,
  PageHeader,
  Radicado,
  TablaResponsiva,
  type Columna,
} from '@penalmind/ui';
import { useSession } from '@/hooks/use-session';
import { useExpedientesQuery } from '@/hooks/use-expedientes';
import { useProximasAudiencias } from '@/hooks/use-actuaciones';
import { useFiltroUrl } from '@/hooks/use-filtro-url';
import { canWrite } from '@/lib/permissions';
import { TONO_ESTADO_EXPEDIENTE } from '@/lib/estados';
import { EstadoExpediente, type Expediente } from '@/types/expediente';
import { ESTADO_EXPEDIENTE_LABELS, ETAPA_PROCESAL_LABELS } from '@/types/labels';

const nombreCliente = (e: Expediente) =>
  e.cliente ? `${e.cliente.nombres} ${e.cliente.apellidos}` : 'Sin cliente';

const normalizar = (s: string) =>
  s.normalize('NFD').replace(/[̀-ͯ]/g, '').toLowerCase();

export default function ExpedientesPage() {
  const { roles } = useSession();
  const { data: expedientes, isLoading, isError, refetch } = useExpedientesQuery();
  const [q, setQ] = useFiltroUrl('q');
  const [estado, setEstado] = useState<EstadoExpediente | 'TODOS'>(EstadoExpediente.ACTIVO);
  const { porExpediente } = useProximasAudiencias((expedientes ?? []).map((e) => e.id));

  const conteo = useMemo(() => {
    const c = new Map<string, number>();
    (expedientes ?? []).forEach((e) => c.set(e.estado, (c.get(e.estado) ?? 0) + 1));
    return c;
  }, [expedientes]);

  const filtrados = useMemo(() => {
    const termino = normalizar(q.trim());
    return (expedientes ?? []).filter(
      (e) =>
        (estado === 'TODOS' || e.estado === estado) &&
        (!termino ||
          normalizar(
            [nombreCliente(e), e.numeroRadicado, e.numeroRadicado?.replace(/\D/g, ''), e.delito].join(' '),
          ).includes(termino)),
    );
  }, [expedientes, q, estado]);

  const columnas: Columna<Expediente>[] = [
    { clave: 'cliente', encabezado: 'Cliente', principal: true, celda: nombreCliente },
    {
      clave: 'radicado',
      encabezado: 'Radicado',
      esencial: true,
      numerica: true,
      celda: (e) => <Radicado valor={e.numeroRadicado} tamano="sm" />,
    },
    { clave: 'delito', encabezado: 'Delito', celda: (e) => e.delito || '—' },
    { clave: 'etapa', encabezado: 'Etapa', esencial: true, celda: (e) => ETAPA_PROCESAL_LABELS[e.etapaProcesal] },
    {
      clave: 'plazo',
      encabezado: 'Próxima audiencia',
      esencial: true,
      celda: (e) => {
        const audiencia = porExpediente.get(e.id);
        return audiencia ? <BadgePlazo fecha={audiencia.fecha} /> : '—';
      },
    },
    {
      clave: 'responsable',
      encabezado: 'Responsable',
      celda: (e) =>
        e.abogadoResponsable ? `${e.abogadoResponsable.nombre} ${e.abogadoResponsable.apellido}` : '—',
    },
    {
      clave: 'estado',
      encabezado: 'Estado',
      celda: (e) => <Etiqueta tono={TONO_ESTADO_EXPEDIENTE[e.estado]}>{ESTADO_EXPEDIENTE_LABELS[e.estado]}</Etiqueta>,
    },
  ];

  return (
    <Box>
      <PageHeader
        titulo="Expedientes"
        descripcion="Casos asignados a ti o compartidos contigo."
        acciones={
          canWrite(roles) && (
            <Button href="/expedientes/nuevo" variant="contained" startIcon={<AddOutlined />}>
              Nuevo expediente
            </Button>
          )
        }
      />

      {isLoading && <CargandoLista etiqueta="Cargando expedientes…" />}
      {isError && (
        <ErrorCarga titulo="No se pudieron cargar los expedientes." onReintentar={() => refetch()} />
      )}
      {expedientes && expedientes.length === 0 && (
        <EstadoVacio
          titulo="Aún no tienes expedientes"
          descripcion="Crea el primero para registrar actuaciones, subir documentos y analizarlo con IA."
          accion={
            canWrite(roles) && (
              <Button href="/expedientes/nuevo" variant="contained">
                Crear expediente
              </Button>
            )
          }
        />
      )}

      {expedientes && expedientes.length > 0 && (
        <>
          <Tabs
            value={estado}
            onChange={(_, v) => setEstado(v)}
            variant="scrollable"
            allowScrollButtonsMobile
            aria-label="Filtrar por estado"
            sx={{ mb: 2 }}
          >
            {[...Object.values(EstadoExpediente), 'TODOS' as const].map((valor) => (
              <Tab
                key={valor}
                value={valor}
                label={`${valor === 'TODOS' ? 'Todos' : ESTADO_EXPEDIENTE_LABELS[valor]} (${
                  valor === 'TODOS' ? expedientes.length : (conteo.get(valor) ?? 0)
                })`}
              />
            ))}
          </Tabs>
          <CampoBusqueda
            etiqueta="Filtrar por cliente, radicado o delito"
            value={q}
            onChange={(e) => setQ(e.target.value)}
            sx={{ mb: 2, width: { xs: '100%', sm: 420 } }}
          />
          {filtrados.length === 0 ? (
            <EstadoVacio
              compacto
              titulo="Ningún expediente coincide"
              descripcion={q ? `No hay resultados para “${q}” en esta pestaña.` : 'No hay expedientes en este estado.'}
              accion={
                (q || estado !== 'TODOS') && (
                  <Button
                    variant="outlined"
                    onClick={() => {
                      setQ('');
                      setEstado('TODOS');
                    }}
                  >
                    Ver todos los expedientes
                  </Button>
                )
              }
            />
          ) : (
            <TablaResponsiva
              etiqueta="Expedientes"
              columnas={columnas}
              filas={filtrados}
              obtenerClave={(e) => e.id}
              obtenerHref={(e) => `/expedientes/${e.id}`}
            />
          )}
        </>
      )}
    </Box>
  );
}
