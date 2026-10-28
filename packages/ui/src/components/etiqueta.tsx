import type { ReactNode } from 'react';
import Box from '@mui/material/Box';

export type TonoEtiqueta =
  | 'tinta'
  | 'neutro'
  | 'exito'
  | 'advertencia'
  | 'error'
  | 'error-solido'
  | 'laton';

const TONOS: Record<TonoEtiqueta, { bg: string; color: string }> = {
  tinta: { bg: 'var(--pm-tinta-sutil)', color: 'var(--pm-tinta)' },
  neutro: { bg: 'var(--pm-superficie-hundida)', color: 'var(--pm-texto-secundario)' },
  exito: { bg: 'var(--pm-exito-sutil)', color: 'var(--pm-exito)' },
  advertencia: { bg: 'var(--pm-advertencia-sutil)', color: 'var(--pm-advertencia)' },
  error: { bg: 'var(--pm-error-sutil)', color: 'var(--pm-error)' },
  'error-solido': { bg: 'var(--pm-error)', color: 'var(--pm-superficie)' },
  laton: { bg: 'var(--pm-laton-sutil)', color: 'var(--pm-laton)' },
};

/**
 * Badge de estado. El color nunca va solo: el texto siempre dice el estado
 * y, cuando hay urgencia, se acompaña de un icono.
 */
export function Etiqueta({
  tono = 'neutro',
  icono,
  children,
  title,
}: {
  tono?: TonoEtiqueta;
  icono?: ReactNode;
  children: ReactNode;
  title?: string;
}) {
  const { bg, color } = TONOS[tono];
  return (
    <Box
      component="span"
      title={title}
      sx={{
        display: 'inline-flex',
        alignItems: 'center',
        gap: '5px',
        fontSize: 'var(--pm-text-xs)',
        fontWeight: 600,
        lineHeight: 1,
        px: 'var(--pm-space-2)',
        py: '5px',
        borderRadius: 'var(--pm-radius-sm)',
        whiteSpace: 'nowrap',
        backgroundColor: bg,
        color,
        '& svg': { fontSize: 14 },
      }}
    >
      {icono}
      {children}
    </Box>
  );
}
