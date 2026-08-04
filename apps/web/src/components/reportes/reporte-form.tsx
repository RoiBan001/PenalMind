'use client';

import { zodResolver } from '@hookform/resolvers/zod';
import { Controller, useForm } from 'react-hook-form';
import {
  Alert,
  Box,
  Button,
  MenuItem,
  Paper,
  TextField,
} from '@mui/material';
import {
  reporteSchema,
  type ReporteFormValues,
} from '@/schemas/reporte.schema';
import { EstadoReporte, TipoReporte } from '@/types/reporte';
import { ESTADO_REPORTE_LABELS, TIPO_REPORTE_LABELS } from '@/types/labels';
import { useClientesQuery } from '@/hooks/use-clientes';

interface ReporteFormProps {
  defaultValues: ReporteFormValues;
  onSubmit: (values: ReporteFormValues) => Promise<void>;
  submitLabel: string;
  isSubmitting: boolean;
  errorMessage?: string | null;
  lockClienteId?: boolean;
}

export function ReporteForm({
  defaultValues,
  onSubmit,
  submitLabel,
  isSubmitting,
  errorMessage,
  lockClienteId,
}: ReporteFormProps) {
  const { data: clientes } = useClientesQuery();
  const {
    register,
    control,
    handleSubmit,
    formState: { errors },
  } = useForm<ReporteFormValues>({
    resolver: zodResolver(reporteSchema),
    defaultValues,
  });

  return (
    <Paper variant="outlined" sx={{ p: { xs: 2, sm: 4 } }}>
      <Box
        component="form"
        onSubmit={handleSubmit(onSubmit)}
        noValidate
        sx={{
          display: 'grid',
          gridTemplateColumns: { xs: '1fr', md: '1fr 1fr' },
          gap: 3,
        }}
      >
        <Controller
          name="clienteId"
          control={control}
          render={({ field }) => (
            <TextField
              {...field}
              select
              fullWidth
              disabled={lockClienteId}
              label="Cliente"
              error={Boolean(errors.clienteId)}
              helperText={errors.clienteId?.message}
              sx={{ gridColumn: { md: '1 / -1' } }}
            >
              <MenuItem value="">Selecciona un cliente</MenuItem>
              {clientes?.map((cliente) => (
                <MenuItem key={cliente.id} value={cliente.id}>
                  {cliente.nombres} {cliente.apellidos} ·{' '}
                  {cliente.numeroDocumento}
                </MenuItem>
              ))}
            </TextField>
          )}
        />

        <TextField
          fullWidth
          label="Título"
          {...register('titulo')}
          error={Boolean(errors.titulo)}
          helperText={errors.titulo?.message}
          sx={{ gridColumn: { md: '1 / -1' } }}
        />

        <Controller
          name="tipo"
          control={control}
          render={({ field }) => (
            <TextField {...field} select fullWidth label="Tipo">
              {Object.values(TipoReporte).map((tipo) => (
                <MenuItem key={tipo} value={tipo}>
                  {TIPO_REPORTE_LABELS[tipo]}
                </MenuItem>
              ))}
            </TextField>
          )}
        />

        <Controller
          name="estado"
          control={control}
          render={({ field }) => (
            <TextField {...field} select fullWidth label="Estado">
              {Object.values(EstadoReporte).map((estado) => (
                <MenuItem key={estado} value={estado}>
                  {ESTADO_REPORTE_LABELS[estado]}
                </MenuItem>
              ))}
            </TextField>
          )}
        />

        <TextField
          fullWidth
          multiline
          rows={10}
          label="Contenido"
          {...register('contenido')}
          error={Boolean(errors.contenido)}
          helperText={errors.contenido?.message}
          sx={{ gridColumn: { md: '1 / -1' } }}
        />

        {errorMessage && (
          <Alert severity="error" sx={{ gridColumn: { md: '1 / -1' } }}>
            {errorMessage}
          </Alert>
        )}

        <Box sx={{ gridColumn: { md: '1 / -1' } }}>
          <Button type="submit" variant="contained" disabled={isSubmitting}>
            {isSubmitting ? 'Guardando...' : submitLabel}
          </Button>
        </Box>
      </Box>
    </Paper>
  );
}
