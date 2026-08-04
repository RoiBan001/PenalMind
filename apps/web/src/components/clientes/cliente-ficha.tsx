import { Box, Paper, Typography } from '@mui/material';
import type { Cliente } from '@/types/cliente';
import { ESTADO_CLIENTE_LABELS, TIPO_DOCUMENTO_LABELS } from '@/types/labels';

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

export function ClienteFicha({ cliente }: { cliente: Cliente }) {
  return (
    <Paper variant="outlined" sx={{ p: { xs: 2, sm: 4 } }}>
      <Box
        sx={{
          display: 'grid',
          gridTemplateColumns: { xs: '1fr', md: '1fr 1fr' },
          gap: 3,
        }}
      >
        <Field
          label="Tipo de documento"
          value={TIPO_DOCUMENTO_LABELS[cliente.tipoDocumento]}
        />
        <Field label="Número de documento" value={cliente.numeroDocumento} />
        <Field label="Nombres" value={cliente.nombres} />
        <Field label="Apellidos" value={cliente.apellidos} />
        <Field label="Email" value={cliente.email} />
        <Field label="Teléfono" value={cliente.telefono} />
        <Field label="Dirección" value={cliente.direccion} />
        <Field label="Ciudad" value={cliente.ciudad} />
        <Field label="Fecha de nacimiento" value={cliente.fechaNacimiento} />
        <Field
          label="Estado"
          value={ESTADO_CLIENTE_LABELS[cliente.estado]}
        />
        {cliente.notas && (
          <Box sx={{ gridColumn: { md: '1 / -1' } }}>
            <Field label="Notas" value={cliente.notas} />
          </Box>
        )}
      </Box>
    </Paper>
  );
}
