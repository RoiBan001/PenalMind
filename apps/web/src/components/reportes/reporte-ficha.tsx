import { Box, Chip, Paper, Stack, Typography } from '@mui/material';
import type { Reporte } from '@/types/reporte';
import { ESTADO_REPORTE_LABELS, TIPO_REPORTE_LABELS } from '@/types/labels';

export function ReporteFicha({ reporte }: { reporte: Reporte }) {
  return (
    <Paper variant="outlined" sx={{ p: { xs: 2, sm: 4 } }}>
      <Stack direction="row" spacing={1} sx={{ mb: 3 }}>
        <Chip label={TIPO_REPORTE_LABELS[reporte.tipo]} size="small" />
        <Chip
          label={ESTADO_REPORTE_LABELS[reporte.estado]}
          size="small"
          color={
            reporte.estado === 'FINALIZADO' ? 'success' : 'default'
          }
        />
      </Stack>
      <Box>
        <Typography variant="caption" color="text.secondary">
          Contenido
        </Typography>
        <Typography variant="body1" sx={{ whiteSpace: 'pre-wrap', mt: 0.5 }}>
          {reporte.contenido}
        </Typography>
      </Box>
    </Paper>
  );
}
