import { Paper, Typography } from '@mui/material';
import { formatFechaHora, LecturaJuridica } from '@penalmind/ui';
import type { Reporte } from '@/types/reporte';

export function ReporteFicha({ reporte }: { reporte: Reporte }) {
  return (
    <Paper variant="outlined" sx={{ p: { xs: 2.5, sm: 4 } }}>
      <LecturaJuridica preservarSaltos>{reporte.contenido}</LecturaJuridica>
      <Typography variant="caption" color="text.secondary" component="p" sx={{ mt: 3 }}>
        Última modificación: {formatFechaHora(reporte.updatedAt)}
      </Typography>
    </Paper>
  );
}
