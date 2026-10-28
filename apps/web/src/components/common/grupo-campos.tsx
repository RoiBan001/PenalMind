import type { ReactNode } from 'react';
import { Box, Typography } from '@mui/material';

/** Agrupa campos relacionados de un formulario bajo un titulo (fieldset). */
export function GrupoCampos({ titulo, children }: { titulo: string; children: ReactNode }) {
  return (
    <Box component="fieldset" sx={{ border: 0, m: 0, p: 0, minWidth: 0 }}>
      <Typography component="legend" variant="h3" sx={{ mb: 2, p: 0 }}>
        {titulo}
      </Typography>
      <Box sx={{ display: 'grid', gridTemplateColumns: { xs: '1fr', md: '1fr 1fr' }, gap: 2.5 }}>{children}</Box>
    </Box>
  );
}
