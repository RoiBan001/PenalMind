'use client';

import { useState } from 'react';
import { zodResolver } from '@hookform/resolvers/zod';
import { Controller, useForm } from 'react-hook-form';
import {
  Alert,
  Box,
  Button,
  MenuItem,
  Paper,
  TextField,
  Typography,
} from '@mui/material';
import {
  jurisprudenciaSchema,
  type JurisprudenciaFormValues,
} from '@/schemas/jurisprudencia.schema';
import { TipoJurisprudencia } from '@/types/jurisprudencia';
import { TIPO_JURISPRUDENCIA_LABELS } from '@/types/labels';

interface JurisprudenciaFormProps {
  defaultValues: JurisprudenciaFormValues;
  onSubmit: (values: JurisprudenciaFormValues, file: File | null) => Promise<void>;
  submitLabel: string;
  isSubmitting: boolean;
  errorMessage?: string | null;
  showFileUpload?: boolean;
}

export function JurisprudenciaForm({
  defaultValues,
  onSubmit,
  submitLabel,
  isSubmitting,
  errorMessage,
  showFileUpload = false,
}: JurisprudenciaFormProps) {
  const {
    register,
    control,
    handleSubmit,
    formState: { errors },
  } = useForm<JurisprudenciaFormValues>({
    resolver: zodResolver(jurisprudenciaSchema),
    defaultValues,
  });
  const [file, setFile] = useState<File | null>(null);

  return (
    <Paper variant="outlined" sx={{ p: { xs: 2, sm: 4 } }}>
      <Box
        component="form"
        onSubmit={handleSubmit((values) => onSubmit(values, file))}
        noValidate
        sx={{
          display: 'grid',
          gridTemplateColumns: { xs: '1fr', md: '1fr 1fr' },
          gap: 3,
        }}
      >
        <Controller
          name="tipo"
          control={control}
          render={({ field }) => (
            <TextField {...field} select fullWidth label="Tipo">
              {Object.values(TipoJurisprudencia).map((tipo) => (
                <MenuItem key={tipo} value={tipo}>
                  {TIPO_JURISPRUDENCIA_LABELS[tipo]}
                </MenuItem>
              ))}
            </TextField>
          )}
        />

        <TextField
          fullWidth
          label="Identificador"
          placeholder="Ej. SP-1234-2024"
          {...register('identificador')}
          error={Boolean(errors.identificador)}
          helperText={errors.identificador?.message}
        />

        <TextField fullWidth label="Corporación" {...register('corporacion')} />

        <TextField
          fullWidth
          type="date"
          label="Fecha"
          slotProps={{ inputLabel: { shrink: true } }}
          {...register('fecha')}
        />

        <TextField
          fullWidth
          label="Magistrado ponente"
          {...register('magistradoPonente')}
        />

        <TextField fullWidth label="Tema" {...register('tema')} />

        <TextField
          fullWidth
          label="Resumen"
          multiline
          minRows={3}
          sx={{ gridColumn: { md: '1 / -1' } }}
          {...register('resumen')}
        />

        <TextField
          fullWidth
          label="Texto completo"
          multiline
          minRows={5}
          sx={{ gridColumn: { md: '1 / -1' } }}
          helperText={
            showFileUpload
              ? 'Si adjuntas un archivo y lo dejas vacío, se extrae automáticamente por OCR.'
              : undefined
          }
          {...register('textoCompleto')}
        />

        <TextField
          fullWidth
          label="URL de la fuente"
          sx={{ gridColumn: { md: '1 / -1' } }}
          {...register('fuenteUrl')}
        />

        {showFileUpload && (
          <Box sx={{ gridColumn: { md: '1 / -1' } }}>
            <Button component="label" variant="outlined">
              {file ? file.name : 'Adjuntar archivo (opcional)'}
              <input
                type="file"
                hidden
                accept=".pdf,.doc,.docx,.jpg,.jpeg,.png,.webp"
                onChange={(e) => setFile(e.target.files?.[0] ?? null)}
              />
            </Button>
            <Typography
              variant="caption"
              color="text.secondary"
              sx={{ display: 'block', mt: 0.5 }}
            >
              PDF, Word o imágenes (jpg, png, webp). Máximo 25 MB.
            </Typography>
          </Box>
        )}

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
