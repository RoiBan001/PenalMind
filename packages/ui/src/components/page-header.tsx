import type { ReactNode } from 'react';
import Box from '@mui/material/Box';
import Breadcrumbs from '@mui/material/Breadcrumbs';
import Link from '@mui/material/Link';
import Typography from '@mui/material/Typography';

export interface Miga {
  label: string;
  href?: string;
}

export function Migas({ items }: { items: Miga[] }) {
  return (
    <Breadcrumbs
      aria-label="Ruta de navegación"
      sx={{ fontSize: 'var(--pm-text-sm)', color: 'var(--pm-texto-secundario)', mb: 1.5 }}
    >
      {items.map((item, i) =>
        item.href && i < items.length - 1 ? (
          <Link key={item.href} href={item.href}>
            {item.label}
          </Link>
        ) : (
          <Box component="span" key={item.label} aria-current="page">
            {item.label}
          </Box>
        ),
      )}
    </Breadcrumbs>
  );
}

/**
 * Encabezado de toda pantalla: migas opcionales, un unico <h1>, descripcion
 * y acciones. En movil las acciones bajan debajo del titulo.
 */
export function PageHeader({
  titulo,
  descripcion,
  migas,
  acciones,
  children,
}: {
  titulo: string;
  descripcion?: ReactNode;
  migas?: Miga[];
  acciones?: ReactNode;
  children?: ReactNode;
}) {
  return (
    <Box component="header" sx={{ mb: 3 }}>
      {migas && migas.length > 0 && <Migas items={migas} />}
      <Box
        sx={{
          display: 'flex',
          flexDirection: { xs: 'column', sm: 'row' },
          alignItems: { xs: 'stretch', sm: 'flex-start' },
          justifyContent: 'space-between',
          gap: 2,
        }}
      >
        <Box sx={{ minWidth: 0 }}>
          <Typography variant="h1" sx={{ textWrap: 'balance', overflowWrap: 'anywhere' }}>
            {titulo}
          </Typography>
          {descripcion && (
            <Typography
              color="text.secondary"
              sx={{ mt: 0.75, maxWidth: 'var(--pm-medida-lectura)' }}
            >
              {descripcion}
            </Typography>
          )}
          {children}
        </Box>
        {acciones && (
          <Box sx={{ display: 'flex', gap: 1, flexWrap: 'wrap', flexShrink: 0 }}>{acciones}</Box>
        )}
      </Box>
    </Box>
  );
}

/** Encabezado de seccion dentro de una pagina (<h2>) con acciones a la derecha. */
export function Seccion({
  titulo,
  acciones,
  children,
  id,
}: {
  titulo: string;
  acciones?: ReactNode;
  children: ReactNode;
  id?: string;
}) {
  const idTitulo = id ? `${id}-titulo` : undefined;
  return (
    <Box component="section" aria-labelledby={idTitulo} sx={{ mt: 5 }}>
      <Box
        sx={{
          display: 'flex',
          alignItems: 'center',
          justifyContent: 'space-between',
          gap: 2,
          mb: 1.5,
          minHeight: 'var(--pm-alto-control)',
        }}
      >
        <Typography variant="h2" id={idTitulo}>
          {titulo}
        </Typography>
        {acciones}
      </Box>
      {children}
    </Box>
  );
}

/** Pares etiqueta/valor como <dl>, en una o dos columnas. */
export function DatosLista({
  datos,
  columnas = 2,
}: {
  datos: { label: string; valor?: ReactNode; ancho?: 'completo' }[];
  columnas?: 1 | 2;
}) {
  return (
    <Box
      component="dl"
      sx={{
        m: 0,
        display: 'grid',
        gridTemplateColumns: { xs: '1fr', md: columnas === 2 ? '1fr 1fr' : '1fr' },
        columnGap: 4,
        rowGap: 2.5,
      }}
    >
      {datos.map((dato) => (
        <Box key={dato.label} sx={{ gridColumn: dato.ancho === 'completo' ? '1 / -1' : undefined, minWidth: 0 }}>
          <Typography component="dt" variant="caption" color="text.secondary">
            {dato.label}
          </Typography>
          <Typography component="dd" sx={{ m: 0, overflowWrap: 'anywhere' }}>
            {dato.valor ?? '—'}
          </Typography>
        </Box>
      ))}
    </Box>
  );
}
