import type { ReactNode } from 'react';
import Box from '@mui/material/Box';
import Typography from '@mui/material/Typography';
import EventOutlined from '@mui/icons-material/EventOutlined';
import { describirPlazo, formatFechaConDia, parseFecha } from '../format';
import { Migas, type Miga } from './page-header';

export interface PlazoCaratula {
  fecha: string;
  descripcion: string;
}

const COLOR_PLAZO = {
  vencido: { bg: 'var(--pm-error-sutil)', color: 'var(--pm-error)' },
  hoy: { bg: 'var(--pm-error-sutil)', color: 'var(--pm-error)' },
  proximo: { bg: 'var(--pm-advertencia-sutil)', color: 'var(--pm-advertencia)' },
  'en-termino': { bg: 'var(--pm-tinta-sutil)', color: 'var(--pm-tinta)' },
};

/**
 * Caratula del expediente: el elemento distintivo del sistema. Como la
 * cubierta del expediente fisico, reune quien, que radicado, en que estado
 * esta y cual es la proxima fecha critica. Usarla solo en el detalle de un
 * expediente (y su cliente); el resto de pantallas usa PageHeader.
 */
export function Caratula({
  titulo,
  radicado,
  etiquetas,
  datos,
  acciones,
  migas,
  plazo,
}: {
  titulo: string;
  radicado?: ReactNode;
  etiquetas?: ReactNode;
  datos?: { label: string; valor: ReactNode }[];
  acciones?: ReactNode;
  migas?: Miga[];
  plazo?: PlazoCaratula | null;
}) {
  const estadoPlazo = plazo ? describirPlazo(plazo.fecha) : null;
  return (
    <Box sx={{ mb: 4 }}>
      {migas && <Migas items={migas} />}
      <Box
        component="header"
        sx={{
          bgcolor: 'var(--pm-superficie)',
          border: '1px solid var(--pm-borde)',
          borderLeft: '4px solid var(--pm-tinta)',
          borderRadius: 'var(--pm-radius-lg)',
          p: { xs: 2.5, sm: 3 },
          display: 'grid',
          gap: 2,
          gridTemplateColumns: { xs: '1fr', md: '1fr auto' },
        }}
      >
        <Box sx={{ minWidth: 0 }}>
          <Typography
            variant="h1"
            sx={{
              fontSize: { xs: 'var(--pm-text-2xl)', sm: 'var(--pm-text-3xl)' },
              letterSpacing: '-0.01em',
              textWrap: 'balance',
              overflowWrap: 'anywhere',
            }}
          >
            {titulo}
          </Typography>
          <Box
            sx={{
              mt: 1.5,
              display: 'flex',
              flexWrap: 'wrap',
              columnGap: 3,
              rowGap: 1.5,
              alignItems: 'flex-end',
            }}
          >
            {radicado && (
              <Box sx={{ display: 'grid', gap: 0.25, minWidth: 0 }}>
                <Typography variant="caption" color="text.secondary">
                  Radicado
                </Typography>
                <Box sx={{ color: 'var(--pm-tinta)' }}>{radicado}</Box>
              </Box>
            )}
            {etiquetas && <Box sx={{ display: 'flex', gap: 1, flexWrap: 'wrap' }}>{etiquetas}</Box>}
            {datos?.map((dato) => (
              <Box key={dato.label} sx={{ display: 'grid', gap: 0.25, minWidth: 0 }}>
                <Typography variant="caption" color="text.secondary">
                  {dato.label}
                </Typography>
                <Typography sx={{ overflowWrap: 'anywhere' }}>{dato.valor}</Typography>
              </Box>
            ))}
          </Box>
        </Box>
        {acciones && (
          <Box sx={{ display: 'flex', gap: 1, flexWrap: 'wrap', alignItems: 'flex-start' }}>
            {acciones}
          </Box>
        )}
        {plazo && estadoPlazo && (
          <Box
            role="status"
            sx={{
              gridColumn: '1 / -1',
              display: 'flex',
              gap: 1.5,
              alignItems: 'center',
              borderRadius: 'var(--pm-radius-md)',
              px: 2,
              py: 1.5,
              fontWeight: 500,
              bgcolor: COLOR_PLAZO[estadoPlazo.tono].bg,
              color: COLOR_PLAZO[estadoPlazo.tono].color,
            }}
          >
            <EventOutlined aria-hidden sx={{ fontSize: 20 }} />
            <span>
              {plazo.descripcion}: {estadoPlazo.texto.toLowerCase()},{' '}
              <time dateTime={parseFecha(plazo.fecha).toISOString().slice(0, 10)}>
                {formatFechaConDia(plazo.fecha)}
              </time>
            </span>
          </Box>
        )}
      </Box>
    </Box>
  );
}
