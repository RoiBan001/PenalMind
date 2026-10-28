import type { ReactNode } from 'react';
import Box from '@mui/material/Box';
import ButtonBase from '@mui/material/ButtonBase';
import Typography from '@mui/material/Typography';

export interface Registro {
  clave: string;
  titulo: ReactNode;
  detalle?: ReactNode;
  /** Badge o dato a la derecha (en movil baja debajo del detalle). */
  extra?: ReactNode;
  href?: string;
  /** Contenido largo bajo el titulo (p. ej. la descripcion de una actuacion). */
  cuerpo?: ReactNode;
}

/**
 * Lista de registros relacionados dentro de un detalle (actuaciones,
 * documentos, reportes, precedentes). <ul>/<li> correctos y filas completas
 * como zona tactil cuando enlazan.
 */
export function ListaRegistros({ registros, etiqueta }: { registros: Registro[]; etiqueta: string }) {
  return (
    <Box
      component="ul"
      aria-label={etiqueta}
      sx={{
        listStyle: 'none',
        m: 0,
        p: 0,
        border: '1px solid var(--pm-borde)',
        borderRadius: 'var(--pm-radius-lg)',
        bgcolor: 'var(--pm-superficie)',
        overflow: 'hidden',
      }}
    >
      {registros.map((r) => {
        const contenido = (
          <Box
            sx={{
              display: 'flex',
              flexDirection: { xs: 'column', sm: 'row' },
              alignItems: { xs: 'flex-start', sm: 'center' },
              justifyContent: 'space-between',
              gap: { xs: 1, sm: 2 },
              width: '100%',
            }}
          >
            <Box sx={{ minWidth: 0 }}>
              <Typography sx={{ fontWeight: 500, color: r.href ? 'var(--pm-tinta)' : undefined, overflowWrap: 'anywhere' }}>
                {r.titulo}
              </Typography>
              {r.detalle && (
                <Typography variant="body2" color="text.secondary" sx={{ mt: 0.25 }}>
                  {r.detalle}
                </Typography>
              )}
              {r.cuerpo && <Box sx={{ mt: 1 }}>{r.cuerpo}</Box>}
            </Box>
            {r.extra && <Box sx={{ flexShrink: 0 }}>{r.extra}</Box>}
          </Box>
        );
        const estilos = {
          display: 'flex',
          width: '100%',
          textAlign: 'left',
          px: 2,
          py: 1.5,
          minHeight: 'var(--pm-tactil-min)',
          color: 'inherit',
        } as const;
        return (
          <Box component="li" key={r.clave} sx={{ '& + &': { borderTop: '1px solid var(--pm-borde)' } }}>
            {r.href ? (
              <ButtonBase href={r.href} sx={{ ...estilos, '&:hover': { bgcolor: 'var(--pm-hover)' } }}>
                {contenido}
              </ButtonBase>
            ) : (
              <Box sx={estilos}>{contenido}</Box>
            )}
          </Box>
        );
      })}
    </Box>
  );
}
