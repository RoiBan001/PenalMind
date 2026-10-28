import type { ReactNode } from 'react';
import Box from '@mui/material/Box';
import Button from '@mui/material/Button';
import Skeleton from '@mui/material/Skeleton';
import Typography from '@mui/material/Typography';
import ErrorOutlineOutlined from '@mui/icons-material/ErrorOutlineOutlined';

// Toda vista con datos tiene tres estados ademas del normal: cargando,
// vacio y error. Ver docs/design-system.md, "Estados de una vista".

/** Estado vacio: explica que falta y ofrece la accion para resolverlo. */
export function EstadoVacio({
  titulo,
  descripcion,
  accion,
  compacto = false,
}: {
  titulo: string;
  descripcion?: ReactNode;
  accion?: ReactNode;
  compacto?: boolean;
}) {
  return (
    <Box
      sx={{
        textAlign: 'center',
        px: 2,
        py: compacto ? 3 : 5,
        border: '1px dashed var(--pm-borde-control)',
        borderRadius: 'var(--pm-radius-lg)',
        bgcolor: 'var(--pm-superficie)',
      }}
    >
      <Typography sx={{ fontWeight: 600, fontSize: compacto ? 'var(--pm-text-md)' : 'var(--pm-text-lg)' }}>
        {titulo}
      </Typography>
      {descripcion && (
        <Typography color="text.secondary" sx={{ mt: 0.5, mx: 'auto', maxWidth: '44ch' }}>
          {descripcion}
        </Typography>
      )}
      {accion && <Box sx={{ mt: 2 }}>{accion}</Box>}
    </Box>
  );
}

/** Error de carga: que paso, como resolverlo y boton para reintentar. */
export function ErrorCarga({
  titulo = 'No se pudo cargar la información.',
  descripcion = 'El servidor no respondió. Revisa tu conexión e inténtalo de nuevo.',
  onReintentar,
}: {
  titulo?: string;
  descripcion?: ReactNode;
  onReintentar?: () => void;
}) {
  return (
    <Box
      role="alert"
      sx={{
        display: 'flex',
        gap: 1.5,
        alignItems: 'flex-start',
        bgcolor: 'var(--pm-error-sutil)',
        borderRadius: 'var(--pm-radius-md)',
        p: 2,
      }}
    >
      <ErrorOutlineOutlined aria-hidden sx={{ color: 'var(--pm-error)', fontSize: 20, mt: '2px' }} />
      <Box>
        <Typography>
          <Box component="strong" sx={{ color: 'var(--pm-error)', fontWeight: 600 }}>
            {titulo}
          </Box>{' '}
          {descripcion}
        </Typography>
        {onReintentar && (
          <Button variant="outlined" size="small" onClick={onReintentar} sx={{ mt: 1.5 }}>
            Reintentar
          </Button>
        )}
      </Box>
    </Box>
  );
}

/** Skeleton de un listado mientras carga React Query. */
export function CargandoLista({ filas = 5, etiqueta = 'Cargando…' }: { filas?: number; etiqueta?: string }) {
  return (
    <Box
      aria-busy="true"
      aria-live="polite"
      sx={{
        border: '1px solid var(--pm-borde)',
        borderRadius: 'var(--pm-radius-lg)',
        bgcolor: 'var(--pm-superficie)',
        p: 2,
        display: 'grid',
        gap: 1.5,
      }}
    >
      <Box component="span" sx={visualmenteOculto}>
        {etiqueta}
      </Box>
      <Skeleton variant="rounded" height={20} width="30%" />
      {Array.from({ length: filas }, (_, i) => (
        <Skeleton key={i} variant="rounded" height={16} width={`${90 - (i % 3) * 12}%`} />
      ))}
    </Box>
  );
}

/** Skeleton de una pantalla de detalle (encabezado + bloque de datos). */
export function CargandoDetalle({ etiqueta = 'Cargando…' }: { etiqueta?: string }) {
  return (
    <Box aria-busy="true" aria-live="polite" sx={{ display: 'grid', gap: 2 }}>
      <Box component="span" sx={visualmenteOculto}>
        {etiqueta}
      </Box>
      <Skeleton variant="rounded" height={14} width={180} />
      <Skeleton variant="rounded" height={36} width="55%" />
      <Skeleton variant="rounded" height={160} />
      <Skeleton variant="rounded" height={96} />
    </Box>
  );
}

export const visualmenteOculto = {
  position: 'absolute',
  width: 1,
  height: 1,
  p: 0,
  m: '-1px',
  overflow: 'hidden',
  clip: 'rect(0 0 0 0)',
  whiteSpace: 'nowrap',
  border: 0,
} as const;
