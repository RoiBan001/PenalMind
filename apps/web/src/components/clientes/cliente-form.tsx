'use client';

import { zodResolver } from '@hookform/resolvers/zod';
import { Controller, useForm } from 'react-hook-form';
import { Box, MenuItem, Paper, TextField } from '@mui/material';
import {
  clienteSchema,
  type ClienteFormValues,
} from '@/schemas/cliente.schema';
import { EstadoCliente, TipoDocumento } from '@/types/cliente';
import {
  ESTADO_CLIENTE_LABELS,
  TIPO_DOCUMENTO_LABELS,
} from '@/types/labels';
import { AccionesFormulario } from '@/components/common/acciones-formulario';
import { GrupoCampos } from '@/components/common/grupo-campos';

interface ClienteFormProps {
  defaultValues: ClienteFormValues;
  onSubmit: (values: ClienteFormValues) => Promise<void>;
  submitLabel: string;
  isSubmitting: boolean;
  errorMessage?: string | null;
  cancelarHref: string;
}

export function ClienteForm({
  defaultValues,
  onSubmit,
  submitLabel,
  isSubmitting,
  errorMessage,
  cancelarHref,
}: ClienteFormProps) {
  const {
    register,
    control,
    handleSubmit,
    formState: { errors, isDirty },
  } = useForm<ClienteFormValues>({
    resolver: zodResolver(clienteSchema),
    defaultValues,
  });

  return (
    <Paper variant="outlined" sx={{ p: { xs: 2, sm: 4 } }}>
      <Box component="form" onSubmit={handleSubmit(onSubmit)} noValidate sx={{ display: 'grid', gap: 4 }}>
        <GrupoCampos titulo="Identificación">
          <Controller
            name="tipoDocumento"
            control={control}
            render={({ field }) => (
              <TextField {...field} select fullWidth required label="Tipo de documento">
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
            required
            label="Número de documento"
            autoComplete="off"
            spellCheck={false}
            slotProps={{ htmlInput: { inputMode: 'numeric' } }}
            {...register('numeroDocumento')}
            error={Boolean(errors.numeroDocumento)}
            helperText={errors.numeroDocumento?.message}
          />
          <TextField
            fullWidth
            required
            label="Nombres"
            autoComplete="off"
            {...register('nombres')}
            error={Boolean(errors.nombres)}
            helperText={errors.nombres?.message}
          />
          <TextField
            fullWidth
            required
            label="Apellidos"
            autoComplete="off"
            {...register('apellidos')}
            error={Boolean(errors.apellidos)}
            helperText={errors.apellidos?.message}
          />
          <TextField
            fullWidth
            type="date"
            label="Fecha de nacimiento"
            slotProps={{ inputLabel: { shrink: true } }}
            {...register('fechaNacimiento')}
          />
        </GrupoCampos>

        <GrupoCampos titulo="Contacto">
          <TextField
            fullWidth
            type="email"
            label="Correo"
            placeholder="nombre@dominio.com"
            autoComplete="off"
            spellCheck={false}
            {...register('email')}
            error={Boolean(errors.email)}
            helperText={errors.email?.message}
          />
          <TextField
            fullWidth
            type="tel"
            label="Teléfono"
            placeholder="300 123 4567"
            autoComplete="off"
            {...register('telefono')}
          />
          <TextField fullWidth label="Dirección" autoComplete="off" {...register('direccion')} />
          <TextField fullWidth label="Ciudad" placeholder="Bogotá…" autoComplete="off" {...register('ciudad')} />
        </GrupoCampos>

        <GrupoCampos titulo="Seguimiento">
          <Controller
            name="estado"
            control={control}
            render={({ field }) => (
              <TextField {...field} select fullWidth required label="Estado">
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
            minRows={4}
            label="Notas"
            helperText="Solo visibles para el equipo de la firma."
            {...register('notas')}
            sx={{ gridColumn: { md: '1 / -1' } }}
          />
        </GrupoCampos>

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
