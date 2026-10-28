'use client';

import { zodResolver } from '@hookform/resolvers/zod';
import { Controller, useForm } from 'react-hook-form';
import {
  Box,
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
import { AccionesFormulario } from '@/components/common/acciones-formulario';
import { useExpedientesQuery } from '@/hooks/use-expedientes';

interface ReporteFormProps {
  defaultValues: ReporteFormValues;
  onSubmit: (values: ReporteFormValues) => Promise<void>;
  submitLabel: string;
  isSubmitting: boolean;
  errorMessage?: string | null;
  cancelarHref: string;
  lockExpedienteId?: boolean;
}

export function ReporteForm({
  defaultValues,
  onSubmit,
  submitLabel,
  isSubmitting,
  errorMessage,
  cancelarHref,
  lockExpedienteId,
}: ReporteFormProps) {
  const { data: expedientes } = useExpedientesQuery();
  const {
    register,
    control,
    handleSubmit,
    formState: { errors, isDirty },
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
              required
              disabled={lockExpedienteId}
              label="Expediente"
              error={Boolean(errors.expedienteId)}
              helperText={errors.expedienteId?.message}
              sx={{ gridColumn: { md: '1 / -1' } }}
            >
              <MenuItem value="" disabled>
                Selecciona un expediente
              </MenuItem>
              {expedientes?.map((expediente) => (
                <MenuItem key={expediente.id} value={expediente.id}>
                  {expediente.cliente
                    ? `${expediente.cliente.nombres} ${expediente.cliente.apellidos}`
                    : 'Cliente'}
                  {expediente.numeroRadicado
                    ? ` (${expediente.numeroRadicado})`
                    : ''}
                </MenuItem>
              ))}
            </TextField>
          )}
        />

        <TextField
          fullWidth
          required
          label="Título"
          autoComplete="off"
          {...register('titulo')}
          error={Boolean(errors.titulo)}
          helperText={errors.titulo?.message}
          sx={{ gridColumn: { md: '1 / -1' } }}
        />

        <Controller
          name="tipo"
          control={control}
          render={({ field }) => (
            <TextField {...field} select fullWidth required label="Tipo">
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
            <TextField {...field} select fullWidth required label="Estado" helperText="Los borradores no se comparten con el cliente.">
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
          minRows={10}
          required
          label="Contenido"
          {...register('contenido')}
          error={Boolean(errors.contenido)}
          helperText={errors.contenido?.message}
          sx={{ gridColumn: { md: '1 / -1' } }}
        />

        <AccionesFormulario
          etiquetaEnviar={submitLabel}
          enviando={isSubmitting}
          hayCambios={isDirty}
          cancelarHref={cancelarHref}
          errorServidor={errorMessage}
        />
      </Box>
    </Paper>
  );
}
