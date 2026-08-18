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
  personaSchema,
  type PersonaFormValues,
} from '@/schemas/persona.schema';
import { Role, ROLE_LABELS } from '@/types/role';

interface PersonaFormProps {
  defaultValues: PersonaFormValues;
  onSubmit: (values: PersonaFormValues) => Promise<void>;
  submitLabel: string;
  isSubmitting: boolean;
  errorMessage?: string | null;
}

export function PersonaForm({
  defaultValues,
  onSubmit,
  submitLabel,
  isSubmitting,
  errorMessage,
}: PersonaFormProps) {
  const {
    register,
    control,
    handleSubmit,
    formState: { errors },
  } = useForm<PersonaFormValues>({
    resolver: zodResolver(personaSchema),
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
        <TextField
          fullWidth
          label="Nombre"
          {...register('nombre')}
          error={Boolean(errors.nombre)}
          helperText={errors.nombre?.message}
        />

        <TextField
          fullWidth
          label="Apellido"
          {...register('apellido')}
          error={Boolean(errors.apellido)}
          helperText={errors.apellido?.message}
        />

        <TextField
          fullWidth
          type="email"
          label="Correo"
          {...register('correo')}
          error={Boolean(errors.correo)}
          helperText={errors.correo?.message}
        />

        <TextField fullWidth label="Teléfono" {...register('telefono')} />

        <Controller
          name="rol"
          control={control}
          render={({ field }) => (
            <TextField
              {...field}
              select
              fullWidth
              label="Rol"
              sx={{ gridColumn: { md: '1 / -1' } }}
            >
              {Object.values(Role).map((rol) => (
                <MenuItem key={rol} value={rol}>
                  {ROLE_LABELS[rol]}
                </MenuItem>
              ))}
            </TextField>
          )}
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
