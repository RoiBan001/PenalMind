'use client';

import { useState } from 'react';
import { zodResolver } from '@hookform/resolvers/zod';
import { Controller, useForm } from 'react-hook-form';
import { Alert, Box, Button, MenuItem, Paper, TextField, Typography } from '@mui/material';
import AddOutlined from '@mui/icons-material/AddOutlined';
import {
  BadgePlazo,
  CargandoLista,
  diasHasta,
  EstadoVacio,
  formatFechaLarga,
  ListaRegistros,
  Seccion,
} from '@penalmind/ui';
import {
  actuacionFormDefaults,
  actuacionSchema,
  type ActuacionFormValues,
} from '@/schemas/actuacion.schema';
import { TipoActuacion } from '@/types/actuacion';
import { TIPO_ACTUACION_LABELS } from '@/types/labels';
import { mensajeError } from '@/lib/estados';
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

  const cerrarForm = () => {
    reset(actuacionFormDefaults);
    setErrorMessage(null);
    setMostrarForm(false);
  };

  // Mas recientes primero; las audiencias futuras quedan arriba con su plazo.
  const ordenadas = [...(actuaciones ?? [])].sort((a, b) => b.fecha.localeCompare(a.fecha));

  return (
    <Seccion
      id="actuaciones"
      titulo="Actuaciones"
      acciones={
        canContribute &&
        !mostrarForm && (
          <Button startIcon={<AddOutlined />} onClick={() => setMostrarForm(true)}>
            Nueva actuación
          </Button>
        )
      }
    >
      {mostrarForm && (
        <Paper
          variant="outlined"
          sx={{ p: { xs: 2, sm: 3 }, mb: 2 }}
          component="form"
          aria-label="Nueva actuación"
          noValidate
          onSubmit={handleSubmit(async (values) => {
            setErrorMessage(null);
            try {
              await createActuacion.mutateAsync(values);
              cerrarForm();
            } catch (error) {
              setErrorMessage(mensajeError(error, 'No se pudo registrar la actuación. Revisa los datos e inténtalo de nuevo.'));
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
              required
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
                <TextField {...field} select fullWidth required label="Tipo">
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
              required
              multiline
              minRows={3}
              label="Descripción"
              {...register('descripcion')}
              error={Boolean(errors.descripcion)}
              helperText={errors.descripcion?.message ?? 'Qué ocurrió y qué sigue. Para audiencias, indica la sala o el despacho.'}
              sx={{ gridColumn: { md: '1 / -1' } }}
            />
            {errorMessage && (
              <Alert severity="error" sx={{ gridColumn: { md: '1 / -1' } }}>
                {errorMessage}
              </Alert>
            )}
            <Box sx={{ gridColumn: { md: '1 / -1' }, display: 'flex', gap: 1, flexWrap: 'wrap' }}>
              <Button type="submit" variant="contained" disabled={createActuacion.isPending}>
                {createActuacion.isPending ? 'Guardando…' : 'Registrar actuación'}
              </Button>
              <Button variant="outlined" onClick={cerrarForm} disabled={createActuacion.isPending}>
                Cancelar
              </Button>
            </Box>
          </Box>
        </Paper>
      )}

      {isLoading && <CargandoLista filas={3} etiqueta="Cargando actuaciones…" />}
      {actuaciones && actuaciones.length === 0 && !mostrarForm && (
        <EstadoVacio
          compacto
          titulo="Sin actuaciones registradas"
          descripcion="Registra audiencias, memoriales, notificaciones y decisiones para llevar la línea de tiempo del caso."
          accion={
            canContribute && (
              <Button variant="outlined" onClick={() => setMostrarForm(true)}>
                Registrar la primera
              </Button>
            )
          }
        />
      )}
      {ordenadas.length > 0 && (
        <ListaRegistros
          etiqueta="Actuaciones del expediente"
          registros={ordenadas.map((a) => ({
            clave: a.id,
            titulo: TIPO_ACTUACION_LABELS[a.tipo],
            detalle: <time dateTime={a.fecha}>{formatFechaLarga(a.fecha)}</time>,
            extra:
              a.tipo === TipoActuacion.AUDIENCIA && diasHasta(a.fecha) >= 0 ? <BadgePlazo fecha={a.fecha} /> : undefined,
            cuerpo: (
              <Typography variant="body2" sx={{ whiteSpace: 'pre-wrap', maxWidth: 'var(--pm-medida-lectura)' }}>
                {a.descripcion}
              </Typography>
            ),
          }))}
        />
      )}
    </Seccion>
  );
}
