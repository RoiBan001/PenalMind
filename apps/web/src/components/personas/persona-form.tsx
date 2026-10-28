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
  personaSchema,
  type PersonaFormValues,
} from '@/schemas/persona.schema';
import { Role, ROLE_LABELS } from '@/types/role';
import { AccionesFormulario } from '@/components/common/acciones-formulario';

interface PersonaFormProps {
  defaultValues: PersonaFormValues;
  onSubmit: (values: PersonaFormValues) => Promise<void>;
  submitLabel: string;
  isSubmitting: boolean;
  errorMessage?: string | null;
  cancelarHref: string;
}

export function PersonaForm({
  defaultValues,
  onSubmit,
  submitLabel,
  isSubmitting,
  errorMessage,
  cancelarHref,
}: PersonaFormProps) {
  const {
    register,
    control,
    handleSubmit,
    formState: { errors, isDirty },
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
          required
          label="Nombre"
          autoComplete="off"
          {...register('nombre')}
          error={Boolean(errors.nombre)}
          helperText={errors.nombre?.message}
        />

        <TextField
          fullWidth
          required
          label="Apellido"
          autoComplete="off"
          {...register('apellido')}
          error={Boolean(errors.apellido)}
          helperText={errors.apellido?.message}
        />

        <TextField
          fullWidth
          required
          type="email"
          label="Correo"
          placeholder="nombre@firma.com"
          autoComplete="off"
          spellCheck={false}
          {...register('correo')}
          error={Boolean(errors.correo)}
          helperText={errors.correo?.message}
        />

        <TextField fullWidth type="tel" label="Teléfono" autoComplete="off" {...register('telefono')} />

        <Controller
          name="rol"
          control={control}
          render={({ field }) => (
            <TextField
              {...field}
              select
              fullWidth
              required
              label="Rol"
              helperText="Define qué puede hacer en la app: el asistente solo consulta."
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
