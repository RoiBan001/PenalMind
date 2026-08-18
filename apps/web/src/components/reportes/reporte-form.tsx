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
import { useExpedientesQuery } from '@/hooks/use-expedientes';

interface ReporteFormProps {
  defaultValues: ReporteFormValues;
  onSubmit: (values: ReporteFormValues) => Promise<void>;
  submitLabel: string;
  isSubmitting: boolean;
  errorMessage?: string | null;
  lockExpedienteId?: boolean;
}

export function ReporteForm({
  defaultValues,
  onSubmit,
  submitLabel,
  isSubmitting,
  errorMessage,
  lockExpedienteId,
}: ReporteFormProps) {
  const { data: expedientes } = useExpedientesQuery();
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
          name="expedienteId"
          control={control}
          render={({ field }) => (
            <TextField
              {...field}
              select
              fullWidth
              disabled={lockExpedienteId}
              label="Expediente"
              error={Boolean(errors.expedienteId)}
              helperText={errors.expedienteId?.message}
              sx={{ gridColumn: { md: '1 / -1' } }}
            >
              <MenuItem value="">Selecciona un expediente</MenuItem>
              {expedientes?.map((expediente) => (
                <MenuItem key={expediente.id} value={expediente.id}>
                  {expediente.cliente
                    ? `${expediente.cliente.nombres} ${expediente.cliente.apellidos}`
                    : 'Cliente'}
                  {expediente.numeroRadicado
                    ? ` · ${expediente.numeroRadicado}`
                    : ''}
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
