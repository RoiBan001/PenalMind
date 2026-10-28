'use client';

import { useRef, useState } from 'react';
import { zodResolver } from '@hookform/resolvers/zod';
import { Controller, useForm } from 'react-hook-form';
import {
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
import { AccionesFormulario } from '@/components/common/acciones-formulario';

interface JurisprudenciaFormProps {
  defaultValues: JurisprudenciaFormValues;
  onSubmit: (values: JurisprudenciaFormValues, file: File | null) => Promise<void>;
  submitLabel: string;
  isSubmitting: boolean;
  errorMessage?: string | null;
  cancelarHref: string;
  showFileUpload?: boolean;
}

export function JurisprudenciaForm({
  defaultValues,
  onSubmit,
  submitLabel,
  isSubmitting,
  errorMessage,
  cancelarHref,
  showFileUpload = false,
}: JurisprudenciaFormProps) {
  const {
    register,
    control,
    handleSubmit,
    formState: { errors, isDirty },
  } = useForm<JurisprudenciaFormValues>({
    resolver: zodResolver(jurisprudenciaSchema),
    defaultValues,
  });
  const [file, setFile] = useState<File | null>(null);
  const archivoRef = useRef<HTMLInputElement>(null);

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
            <TextField {...field} select fullWidth required label="Tipo">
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
          required
          label="Identificador"
          placeholder="T-230/26, SP430-2026…"
          autoComplete="off"
          spellCheck={false}
          slotProps={{ htmlInput: { sx: { fontFamily: 'var(--pm-font-mono)' } } }}
          {...register('identificador')}
          error={Boolean(errors.identificador)}
          helperText={errors.identificador?.message}
        />

        <TextField fullWidth label="Corporación" placeholder="Corte Constitucional…" autoComplete="off" {...register('corporacion')} />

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
          autoComplete="off"
          {...register('magistradoPonente')}
        />

        <TextField fullWidth label="Tema" autoComplete="off" {...register('tema')} />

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
          type="url"
          label="Enlace a la fuente oficial"
          placeholder="https://www.corteconstitucional.gov.co/relatoria/…"
          autoComplete="off"
          spellCheck={false}
          sx={{ gridColumn: { md: '1 / -1' } }}
          {...register('fuenteUrl')}
        />

        {showFileUpload && (
          <Box sx={{ gridColumn: { md: '1 / -1' } }}>
            <input
              ref={archivoRef}
              type="file"
              hidden
              accept=".pdf,.doc,.docx,.jpg,.jpeg,.png,.webp"
              onChange={(e) => setFile(e.target.files?.[0] ?? null)}
            />
            <Button variant="outlined" onClick={() => archivoRef.current?.click()}>
              {file ? file.name : 'Adjuntar PDF de la providencia'}
            </Button>
            <Typography
              variant="caption"
              color="text.secondary"
              sx={{ display: 'block', mt: 0.5 }}
            >
              Opcional. PDF, Word o imágenes (jpg, png, webp), hasta 25&nbsp;MB.
            </Typography>
          </Box>
        )}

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
