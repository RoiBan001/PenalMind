'use client';

import { useState } from 'react';
import { zodResolver } from '@hookform/resolvers/zod';
import { Controller, useForm } from 'react-hook-form';
import { isAxiosError } from 'axios';
import {
  Alert,
  Box,
  Button,
  MenuItem,
  Paper,
  Stack,
  TextField,
  Typography,
} from '@mui/material';
import {
  actuacionFormDefaults,
  actuacionSchema,
  type ActuacionFormValues,
} from '@/schemas/actuacion.schema';
import { TipoActuacion } from '@/types/actuacion';
import { TIPO_ACTUACION_LABELS } from '@/types/labels';
import {
  useActuacionesQuery,
  useCreateActuacion,
} from '@/hooks/use-actuaciones';

export function ActuacionesSection({
  expedienteId,
  canContribute,
}: {
  expedienteId: string;
  canContribute: boolean;
}) {
  const { data: actuaciones, isLoading } = useActuacionesQuery(expedienteId);
  const createActuacion = useCreateActuacion(expedienteId);
  const [mostrarForm, setMostrarForm] = useState(false);
  const [errorMessage, setErrorMessage] = useState<string | null>(null);

  const {
    register,
    control,
    handleSubmit,
    reset,
    formState: { errors },
  } = useForm<ActuacionFormValues>({
    resolver: zodResolver(actuacionSchema),
    defaultValues: actuacionFormDefaults,
  });

  return (
    <Box sx={{ mt: 5 }}>
      <Stack
        direction="row"
        sx={{ mb: 2, justifyContent: 'space-between', alignItems: 'center' }}
      >
        <Typography variant="h6" sx={{ fontWeight: 600 }}>
          Actuaciones
        </Typography>
        {canContribute && (
          <Button size="small" onClick={() => setMostrarForm((v) => !v)}>
            {mostrarForm ? 'Cancelar' : '+ Nueva actuación'}
          </Button>
        )}
      </Stack>

      {mostrarForm && (
        <Paper
          variant="outlined"
          sx={{ p: 3, mb: 3 }}
          component="form"
          onSubmit={handleSubmit(async (values) => {
            setErrorMessage(null);
            try {
              await createActuacion.mutateAsync(values);
              reset(actuacionFormDefaults);
              setMostrarForm(false);
            } catch (error) {
              setErrorMessage(
                isAxiosError(error)
                  ? (error.response?.data?.message ??
                      'No se pudo registrar la actuación.')
                  : 'No se pudo registrar la actuación.',
              );
            }
          })}
        >
          <Box
            sx={{
              display: 'grid',
              gridTemplateColumns: { xs: '1fr', md: '1fr 1fr' },
              gap: 2,
            }}
          >
            <TextField
              fullWidth
              type="date"
              label="Fecha"
              slotProps={{ inputLabel: { shrink: true } }}
              {...register('fecha')}
              error={Boolean(errors.fecha)}
              helperText={errors.fecha?.message}
            />
            <Controller
              name="tipo"
              control={control}
              render={({ field }) => (
                <TextField {...field} select fullWidth label="Tipo">
                  {Object.values(TipoActuacion).map((tipo) => (
                    <MenuItem key={tipo} value={tipo}>
                      {TIPO_ACTUACION_LABELS[tipo]}
                    </MenuItem>
                  ))}
                </TextField>
              )}
            />
            <TextField
              fullWidth
              multiline
              rows={3}
              label="Descripción"
              {...register('descripcion')}
              error={Boolean(errors.descripcion)}
              helperText={errors.descripcion?.message}
              sx={{ gridColumn: { md: '1 / -1' } }}
            />
            {errorMessage && (
              <Alert severity="error" sx={{ gridColumn: { md: '1 / -1' } }}>
                {errorMessage}
              </Alert>
            )}
            <Box sx={{ gridColumn: { md: '1 / -1' } }}>
              <Button
                type="submit"
                variant="contained"
                disabled={createActuacion.isPending}
              >
                {createActuacion.isPending ? 'Guardando...' : 'Registrar'}
              </Button>
            </Box>
          </Box>
        </Paper>
      )}

      {isLoading && (
        <Typography color="text.secondary">Cargando actuaciones...</Typography>
      )}
      {actuaciones && actuaciones.length === 0 && (
        <Typography color="text.secondary">
          Todavía no hay actuaciones registradas.
        </Typography>
      )}
      {actuaciones && actuaciones.length > 0 && (
        <Stack spacing={1.5}>
          {actuaciones.map((actuacion) => (
            <Paper key={actuacion.id} variant="outlined" sx={{ p: 2 }}>
              <Stack
                direction="row"
                spacing={1}
                sx={{ mb: 0.5, alignItems: 'center' }}
              >
                <Typography variant="body2" sx={{ fontWeight: 600 }}>
                  {TIPO_ACTUACION_LABELS[actuacion.tipo]}
                </Typography>
                <Typography variant="caption" color="text.secondary">
                  {actuacion.fecha}
                </Typography>
              </Stack>
              <Typography variant="body2">{actuacion.descripcion}</Typography>
            </Paper>
          ))}
        </Stack>
      )}
    </Box>
  );
}
