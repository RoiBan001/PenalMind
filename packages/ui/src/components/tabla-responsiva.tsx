'use client';

import { useState, type ReactNode } from 'react';
import Box from '@mui/material/Box';
import ButtonBase from '@mui/material/ButtonBase';
import Link from '@mui/material/Link';
import Pagination from '@mui/material/Pagination';
import Table from '@mui/material/Table';
import TableBody from '@mui/material/TableBody';
import TableCell from '@mui/material/TableCell';
import TableHead from '@mui/material/TableHead';
import TableRow from '@mui/material/TableRow';
import Typography from '@mui/material/Typography';
import { formatNumero } from '../format';

export interface Columna<T> {
  clave: string;
  encabezado: string;
  celda: (fila: T) => ReactNode;
  /** Titulo de la tarjeta en movil y enlace a la fila en escritorio. */
  principal?: boolean;
  /** Se muestra en la tarjeta movil (ademas de la principal). */
  esencial?: boolean;
  alinear?: 'left' | 'right';
  /** Numeros y fechas: cifras tabulares, sin cortar. */
  numerica?: boolean;
}

const POR_PAGINA = 25;

/**
 * Listado de registros: tabla densa desde 600px, lista de tarjetas tactiles
 * debajo (las tablas anchas esconden columnas en movil). Pagina solo
 * cuando hay mas de 25 filas.
 */
export function TablaResponsiva<T>({
  columnas,
  filas,
  obtenerClave,
  obtenerHref,
  etiqueta,
  porPagina = POR_PAGINA,
}: {
  columnas: Columna<T>[];
  filas: T[];
  obtenerClave: (fila: T) => string;
  obtenerHref?: (fila: T) => string;
  /** Nombre accesible de la tabla, p. ej. "Expedientes". */
  etiqueta: string;
  porPagina?: number;
}) {
  const [pagina, setPagina] = useState(1);
  const totalPaginas = Math.max(1, Math.ceil(filas.length / porPagina));
  const paginaActual = Math.min(pagina, totalPaginas);
  const visibles = filas.slice((paginaActual - 1) * porPagina, paginaActual * porPagina);
  const principal = columnas.find((c) => c.principal) ?? columnas[0];
  const esenciales = columnas.filter((c) => c.esencial && c !== principal);

  return (
    <Box>
      {/* Escritorio y tablet */}
      <Box
        sx={{
          display: { xs: 'none', sm: 'block' },
          overflowX: 'auto',
          border: '1px solid var(--pm-borde)',
          borderRadius: 'var(--pm-radius-lg)',
          bgcolor: 'var(--pm-superficie)',
        }}
      >
        <Table size="small" aria-label={etiqueta}>
          <TableHead>
            <TableRow>
              {columnas.map((col) => (
                <TableCell key={col.clave} align={col.alinear}>
                  {col.encabezado}
                </TableCell>
              ))}
            </TableRow>
          </TableHead>
          <TableBody>
            {visibles.map((fila) => (
              <TableRow key={obtenerClave(fila)} hover sx={{ '&:last-child td': { border: 0 } }}>
                {columnas.map((col) => (
                  <TableCell
                    key={col.clave}
                    align={col.alinear}
                    sx={col.numerica ? { fontVariantNumeric: 'tabular-nums', whiteSpace: 'nowrap' } : undefined}
                  >
                    {col === principal && obtenerHref ? (
                      <Link href={obtenerHref(fila)}>{col.celda(fila)}</Link>
                    ) : (
                      col.celda(fila)
                    )}
                  </TableCell>
                ))}
              </TableRow>
            ))}
          </TableBody>
        </Table>
      </Box>

      {/* Movil */}
      <Box
        component="ul"
        aria-label={etiqueta}
        sx={{ display: { xs: 'grid', sm: 'none' }, gap: 1, listStyle: 'none', m: 0, p: 0 }}
      >
        {visibles.map((fila) => {
          const contenido = (
            <>
              <Typography sx={{ fontWeight: 600, color: obtenerHref ? 'var(--pm-tinta)' : undefined }}>
                {principal.celda(fila)}
              </Typography>
              {esenciales.length > 0 && (
                <Box component="dl" sx={{ m: 0, mt: 0.75, display: 'grid', gap: 0.5 }}>
                  {esenciales.map((col) => (
                    <Box key={col.clave} sx={{ display: 'flex', gap: 1, alignItems: 'baseline', flexWrap: 'wrap' }}>
                      <Typography component="dt" variant="caption" color="text.secondary" sx={{ minWidth: 88 }}>
                        {col.encabezado}
                      </Typography>
                      <Typography component="dd" variant="body2" sx={{ m: 0, minWidth: 0, overflowWrap: 'anywhere' }}>
                        {col.celda(fila)}
                      </Typography>
                    </Box>
                  ))}
                </Box>
              )}
            </>
          );
          const estilos = {
            display: 'block',
            width: '100%',
            textAlign: 'left',
            p: 2,
            minHeight: 'var(--pm-tactil-min)',
            border: '1px solid var(--pm-borde)',
            borderRadius: 'var(--pm-radius-lg)',
            bgcolor: 'var(--pm-superficie)',
            color: 'inherit',
            textDecoration: 'none',
          } as const;
          return (
            <li key={obtenerClave(fila)}>
              {obtenerHref ? (
                <ButtonBase href={obtenerHref(fila)} sx={{ ...estilos, '&:active': { bgcolor: 'var(--pm-hover)' } }}>
                  {contenido}
                </ButtonBase>
              ) : (
                <Box sx={estilos}>{contenido}</Box>
              )}
            </li>
          );
        })}
      </Box>

      {totalPaginas > 1 && (
        <Box
          sx={{
            mt: 2,
            display: 'flex',
            flexDirection: { xs: 'column', sm: 'row' },
            gap: 1,
            alignItems: 'center',
            justifyContent: 'space-between',
          }}
        >
          <Typography variant="body2" color="text.secondary" aria-live="polite">
            {formatNumero((paginaActual - 1) * porPagina + 1)}–
            {formatNumero(Math.min(paginaActual * porPagina, filas.length))} de {formatNumero(filas.length)}
          </Typography>
          <Pagination
            count={totalPaginas}
            page={paginaActual}
            onChange={(_, p) => setPagina(p)}
            shape="rounded"
            siblingCount={0}
            getItemAriaLabel={(tipo, p) =>
              tipo === 'page' ? `Página ${p}` : tipo === 'next' ? 'Página siguiente' : tipo === 'previous' ? 'Página anterior' : `Ir a ${tipo}`
            }
          />
        </Box>
      )}
    </Box>
  );
}
