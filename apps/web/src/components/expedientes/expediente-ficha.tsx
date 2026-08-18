import { Box, Chip, Paper, Stack, Typography } from '@mui/material';
import type { Expediente } from '@/types/expediente';
import { ESTADO_EXPEDIENTE_LABELS, ETAPA_PROCESAL_LABELS } from '@/types/labels';

function Field({ label, value }: { label: string; value?: string | null }) {
  return (
    <Box>
      <Typography variant="caption" color="text.secondary">
        {label}
      </Typography>
      <Typography variant="body1">{value || '—'}</Typography>
    </Box>
  );
}

export function ExpedienteFicha({ expediente }: { expediente: Expediente }) {
  return (
    <Paper variant="outlined" sx={{ p: { xs: 2, sm: 4 } }}>
      <Box
        sx={{
          display: 'grid',
          gridTemplateColumns: { xs: '1fr', md: '1fr 1fr' },
          gap: 3,
        }}
      >
        <Field label="Número de radicado" value={expediente.numeroRadicado} />
        <Field label="Delito" value={expediente.delito} />
        <Field
          label="Etapa procesal"
          value={ETAPA_PROCESAL_LABELS[expediente.etapaProcesal]}
        />
        <Field label="Estado" value={ESTADO_EXPEDIENTE_LABELS[expediente.estado]} />
        <Field
          label="Abogado responsable"
          value={
            expediente.abogadoResponsable
              ? `${expediente.abogadoResponsable.nombre} ${expediente.abogadoResponsable.apellido}`
              : undefined
          }
        />
        <Field label="Fecha de apertura" value={expediente.fechaApertura} />
        {expediente.resumen && (
          <Box sx={{ gridColumn: { md: '1 / -1' } }}>
            <Field label="Resumen" value={expediente.resumen} />
          </Box>
        )}
        <Box sx={{ gridColumn: { md: '1 / -1' } }}>
          <Typography variant="caption" color="text.secondary">
            Compartido con
          </Typography>
          <Stack direction="row" spacing={1} sx={{ mt: 0.5, flexWrap: 'wrap', gap: 1 }}>
            {expediente.compartidos.length === 0 && (
              <Typography variant="body2" color="text.secondary">
                No compartido con nadie más.
              </Typography>
            )}
            {expediente.compartidos.map((persona) => (
              <Chip
                key={persona.id}
                size="small"
                label={`${persona.nombre} ${persona.apellido}`}
              />
            ))}
          </Stack>
        </Box>
      </Box>
    </Paper>
  );
}
