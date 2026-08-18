'use client';

import { zodResolver } from '@hookform/resolvers/zod';
import { Controller, useForm } from 'react-hook-form';
import {
  Alert,
  Autocomplete,
  Box,
  Button,
  Chip,
  MenuItem,
  Paper,
  TextField,
} from '@mui/material';
import {
  expedienteSchema,
  type ExpedienteFormValues,
} from '@/schemas/expediente.schema';
import { EstadoExpediente, EtapaProcesal } from '@/types/expediente';
import { ESTADO_EXPEDIENTE_LABELS, ETAPA_PROCESAL_LABELS } from '@/types/labels';
import { ROLE_LABELS, Role } from '@/types/role';
import { useClientesQuery } from '@/hooks/use-clientes';
import { usePersonasQuery } from '@/hooks/use-personas';
import type { Persona } from '@/types/persona';

interface ExpedienteFormProps {
  defaultValues: ExpedienteFormValues;
  onSubmit: (values: ExpedienteFormValues) => Promise<void>;
  submitLabel: string;
  isSubmitting: boolean;
  errorMessage?: string | null;
  lockClienteId?: boolean;
}

export function ExpedienteForm({
  defaultValues,
  onSubmit,
  submitLabel,
  isSubmitting,
  errorMessage,
  lockClienteId,
}: ExpedienteFormProps) {
  const { data: clientes } = useClientesQuery();
  const { data: personas } = usePersonasQuery();
  const responsables = personas?.filter((p) => p.rol !== Role.ASISTENTE) ?? [];

  const {
    register,
    control,
    handleSubmit,
    formState: { errors },
  } = useForm<ExpedienteFormValues>({
    resolver: zodResolver(expedienteSchema),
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
          name="clienteId"
          control={control}
          render={({ field }) => (
            <TextField
              {...field}
              select
              fullWidth
              disabled={lockClienteId}
              label="Cliente"
              error={Boolean(errors.clienteId)}
              helperText={errors.clienteId?.message}
            >
              <MenuItem value="">Selecciona un cliente</MenuItem>
              {clientes?.map((cliente) => (
                <MenuItem key={cliente.id} value={cliente.id}>
                  {cliente.nombres} {cliente.apellidos} ·{' '}
                  {cliente.numeroDocumento}
                </MenuItem>
              ))}
            </TextField>
          )}
        />

        <Controller
          name="abogadoResponsableId"
          control={control}
          render={({ field }) => (
            <TextField
              {...field}
              select
              fullWidth
              label="Abogado responsable"
              error={Boolean(errors.abogadoResponsableId)}
              helperText={errors.abogadoResponsableId?.message}
            >
              <MenuItem value="">Selecciona un responsable</MenuItem>
              {responsables.map((persona) => (
                <MenuItem key={persona.id} value={persona.id}>
                  {persona.nombre} {persona.apellido}
                </MenuItem>
              ))}
            </TextField>
          )}
        />

        <TextField
          fullWidth
          label="Número de radicado"
          {...register('numeroRadicado')}
        />

        <TextField fullWidth label="Delito" {...register('delito')} />

        <Controller
          name="etapaProcesal"
          control={control}
          render={({ field }) => (
            <TextField {...field} select fullWidth label="Etapa procesal">
              {Object.values(EtapaProcesal).map((etapa) => (
                <MenuItem key={etapa} value={etapa}>
                  {ETAPA_PROCESAL_LABELS[etapa]}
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
              {Object.values(EstadoExpediente).map((estado) => (
                <MenuItem key={estado} value={estado}>
                  {ESTADO_EXPEDIENTE_LABELS[estado]}
                </MenuItem>
              ))}
            </TextField>
          )}
        />

        <TextField
          fullWidth
          type="date"
          label="Fecha de apertura"
          slotProps={{ inputLabel: { shrink: true } }}
          {...register('fechaApertura')}
        />

        <TextField
          fullWidth
          multiline
          rows={3}
          label="Resumen"
          {...register('resumen')}
        />

        <Controller
          name="compartidosIds"
          control={control}
          render={({ field }) => {
            const seleccionados = (personas ?? []).filter((persona) =>
              field.value.includes(persona.id),
            );
            return (
              <Autocomplete
                multiple
                options={personas ?? []}
                value={seleccionados}
                getOptionLabel={(persona: Persona) =>
                  `${persona.nombre} ${persona.apellido} · ${ROLE_LABELS[persona.rol]}`
                }
                isOptionEqualToValue={(a, b) => a.id === b.id}
                onChange={(_, nuevoValor) =>
                  field.onChange(nuevoValor.map((persona) => persona.id))
                }
                renderValue={(value, getItemProps) =>
                  value.map((persona, index) => (
                    <Chip
                      label={`${persona.nombre} ${persona.apellido}`}
                      size="small"
                      {...getItemProps({ index })}
                      key={persona.id}
                    />
                  ))
                }
                renderInput={(params) => (
                  <TextField
                    {...params}
                    label="Compartir con"
                    placeholder="Buscar abogado o asistente..."
                  />
                )}
                sx={{ gridColumn: { md: '1 / -1' } }}
              />
            );
          }}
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
