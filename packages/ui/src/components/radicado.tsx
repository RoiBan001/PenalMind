import Box from '@mui/material/Box';
import { formatRadicado } from '../format';

/**
 * Radicados, identificadores de sentencia y artículos: siempre en
 * monoespaciada con cifras tabulares, para leer y comparar dígito a dígito.
 */
export function Radicado({
  valor,
  tamano = 'md',
}: {
  valor?: string | null;
  tamano?: 'sm' | 'md' | 'lg';
}) {
  if (!valor) {
    return (
      <Box component="span" sx={{ color: 'var(--pm-texto-secundario)' }}>
        Sin radicado
      </Box>
    );
  }
  return (
    <Box
      component="span"
      translate="no"
      sx={{
        fontFamily: 'var(--pm-font-mono)',
        fontVariantNumeric: 'tabular-nums',
        fontSize: tamano === 'lg' ? 'var(--pm-text-lg)' : tamano === 'sm' ? 'var(--pm-text-sm)' : 'inherit',
        fontWeight: tamano === 'lg' ? 500 : 400,
        letterSpacing: '0.01em',
        overflowWrap: 'anywhere',
      }}
    >
      {formatRadicado(valor)}
    </Box>
  );
}
