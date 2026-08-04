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
  clienteSchema,
  type ClienteFormValues,
} from '@/schemas/cliente.schema';
import { EstadoCliente, TipoDocumento } from '@/types/cliente';
import {
  ESTADO_CLIENTE_LABELS,
  TIPO_DOCUMENTO_LABELS,
} from '@/types/labels';

interface ClienteFormProps {
  defaultValues: ClienteFormValues;
  onSubmit: (values: ClienteFormValues) => Promise<void>;
  submitLabel: string;
  isSubmitting: boolean;
  errorMessage?: string | null;
}

export function ClienteForm({
  defaultValues,
  onSubmit,
  submitLabel,
  isSubmitting,
  errorMessage,
}: ClienteFormProps) {
  const {
    register,
    control,
    handleSubmit,
    formState: { errors },
  } = useForm<ClienteFormValues>({
    resolver: zodResolver(clienteSchema),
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
          name="tipoDocumento"
          control={control}
          render={({ field }) => (
            <TextField {...field} select fullWidth label="Tipo de documento">
              {Object.values(TipoDocumento).map((tipo) => (
                <MenuItem key={tipo} value={tipo}>
                  {TIPO_DOCUMENTO_LABELS[tipo]}
                </MenuItem>
              ))}
            </TextField>
          )}
        />

        <TextField
          fullWidth
          label="Número de documento"
          {...register('numeroDocumento')}
          error={Boolean(errors.numeroDocumento)}
          helperText={errors.numeroDocumento?.message}
        />

        <TextField
          fullWidth
          label="Nombres"
          {...register('nombres')}
          error={Boolean(errors.nombres)}
          helperText={errors.nombres?.message}
        />

        <TextField
          fullWidth
          label="Apellidos"
          {...register('apellidos')}
          error={Boolean(errors.apellidos)}
          helperText={errors.apellidos?.message}
        />

        <TextField
          fullWidth
          type="email"
          label="Email"
          {...register('email')}
          error={Boolean(errors.email)}
          helperText={errors.email?.message}
        />

        <TextField fullWidth label="Teléfono" {...register('telefono')} />

        <TextField fullWidth label="Dirección" {...register('direccion')} />

        <TextField fullWidth label="Ciudad" {...register('ciudad')} />

        <TextField
          fullWidth
          type="date"
          label="Fecha de nacimiento"
          slotProps={{ inputLabel: { shrink: true } }}
          {...register('fechaNacimiento')}
        />

        <Controller
          name="estado"
          control={control}
          render={({ field }) => (
            <TextField {...field} select fullWidth label="Estado">
              {Object.values(EstadoCliente).map((estado) => (
                <MenuItem key={estado} value={estado}>
                  {ESTADO_CLIENTE_LABELS[estado]}
                </MenuItem>
              ))}
            </TextField>
          )}
        />

        <TextField
          fullWidth
          multiline
          rows={4}
          label="Notas"
          {...register('notas')}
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
