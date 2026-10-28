'use client';

import { useMemo, type ReactNode } from 'react';
import { Box, Button } from '@mui/material';
import {
  CampoBusqueda,
  CargandoLista,
  EstadoVacio,
  ErrorCarga,
  PageHeader,
  TablaResponsiva,
  type Columna,
} from '@penalmind/ui';
import { useFiltroUrl } from '@/hooks/use-filtro-url';

const normalizar = (s: string) =>
  s.normalize('NFD').replace(/[̀-ͯ]/g, '').toLowerCase();

/**
 * Pantalla de listado estandar: encabezado, filtro sincronizado con la URL
 * (?q=), tabla responsiva y los estados de carga, vacio y error. Toda
 * pantalla de listado nueva debe usarla (ver docs/design-system.md).
 */
export function Listado<T>({
  titulo,
  descripcion,
  acciones,
  datos,
  cargando,
  error,
  onReintentar,
  columnas,
  obtenerClave,
  obtenerHref,
  textoBusqueda,
  etiquetaBusqueda,
  vacio,
  antesDeTabla,
}: {
  titulo: string;
  descripcion?: ReactNode;
  acciones?: ReactNode;
  datos: T[] | undefined;
  cargando: boolean;
  error: boolean;
  onReintentar: () => void;
  columnas: Columna<T>[];
  obtenerClave: (fila: T) => string;
  obtenerHref?: (fila: T) => string;
  /** Texto contra el que se filtra cada fila. Sin esto no hay buscador. */
  textoBusqueda?: (fila: T) => string;
  etiquetaBusqueda?: string;
  vacio: { titulo: string; descripcion?: ReactNode; accion?: ReactNode };
  antesDeTabla?: ReactNode;
}) {
  const [q, setQ] = useFiltroUrl('q');

  const filtrados = useMemo(() => {
    const termino = normalizar(q.trim());
    if (!termino || !textoBusqueda) return datos ?? [];
    return (datos ?? []).filter((fila) => normalizar(textoBusqueda(fila)).includes(termino));
  }, [datos, q, textoBusqueda]);

  return (
    <Box>
      <PageHeader titulo={titulo} descripcion={descripcion} acciones={acciones} />

      {cargando && <CargandoLista etiqueta={`Cargando ${titulo.toLowerCase()}…`} />}
      {error && (
        <ErrorCarga titulo={`No se pudieron cargar los ${titulo.toLowerCase()}.`} onReintentar={onReintentar} />
      )}
      {datos && datos.length === 0 && <EstadoVacio {...vacio} />}

      {datos && datos.length > 0 && (
        <>
          {antesDeTabla}
          {textoBusqueda && (
            <CampoBusqueda
              etiqueta={etiquetaBusqueda ?? 'Filtrar'}
              value={q}
              onChange={(e) => setQ(e.target.value)}
              sx={{ mb: 2, width: { xs: '100%', sm: 420 } }}
            />
          )}
          {filtrados.length === 0 ? (
            <EstadoVacio
              compacto
              titulo="Ningún resultado coincide"
              descripcion={`No hay resultados para “${q}”.`}
              accion={
                <Button variant="outlined" onClick={() => setQ('')}>
                  Quitar filtro
                </Button>
              }
            />
          ) : (
            <TablaResponsiva
              etiqueta={titulo}
              columnas={columnas}
              filas={filtrados}
              obtenerClave={obtenerClave}
              obtenerHref={obtenerHref}
            />
          )}
        </>
      )}
    </Box>
  );
}
