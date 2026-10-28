'use client';

import { zodResolver } from '@hookform/resolvers/zod';
import { Controller, useForm } from 'react-hook-form';
import { Autocomplete, Box, Chip, MenuItem, Paper, TextField } from '@mui/material';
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
import { AccionesFormulario } from '@/components/common/acciones-formulario';
import { GrupoCampos } from '@/components/common/grupo-campos';

interface ExpedienteFormProps {
  defaultValues: ExpedienteFormValues;
  onSubmit: (values: ExpedienteFormValues) => Promise<void>;
  submitLabel: string;
  isSubmitting: boolean;
  errorMessage?: string | null;
  lockClienteId?: boolean;
  cancelarHref: string;
}

export function ExpedienteForm({
  defaultValues,
  onSubmit,
  submitLabel,
  isSubmitting,
  errorMessage,
  lockClienteId,
  cancelarHref,
}: ExpedienteFormProps) {
  const { data: clientes } = useClientesQuery();
  const { data: personas } = usePersonasQuery();
  const responsables = personas?.filter((p) => p.rol !== Role.ASISTENTE) ?? [];

  const {
    register,
    control,
    handleSubmit,
    formState: { errors, isDirty },
  } = useForm<ExpedienteFormValues>({
    resolver: zodResolver(expedienteSchema),
    defaultValues,
  });

  return (
    <Paper variant="outlined" sx={{ p: { xs: 2, sm: 4 } }}>
      <Box component="form" onSubmit={handleSubmit(onSubmit)} noValidate sx={{ display: 'grid', gap: 4 }}>
        <GrupoCampos titulo="Partes">
          <Controller
            name="clienteId"
            control={control}
            render={({ field }) => (
              <TextField
                {...field}
                select
                fullWidth
                required
                disabled={lockClienteId}
                label="Cliente"
                error={Boolean(errors.clienteId)}
                helperText={errors.clienteId?.message}
              >
                <MenuItem value="" disabled>
                  Selecciona un cliente
                </MenuItem>
                {clientes?.map((cliente) => (
                  <MenuItem key={cliente.id} value={cliente.id}>
                    {cliente.nombres} {cliente.apellidos} ({cliente.tipoDocumento} {cliente.numeroDocumento})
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
                required
                label="Abogado responsable"
                error={Boolean(errors.abogadoResponsableId)}
                helperText={errors.abogadoResponsableId?.message}
              >
                <MenuItem value="" disabled>
                  Selecciona un responsable
                </MenuItem>
                {responsables.map((persona) => (
                  <MenuItem key={persona.id} value={persona.id}>
                    {persona.nombre} {persona.apellido}
                  </MenuItem>
                ))}
              </TextField>
            )}
          />
        </GrupoCampos>

        <GrupoCampos titulo="Proceso">
          <TextField
            fullWidth
            label="Número de radicado"
            placeholder="11001-60-00-013-2024-00123-00"
            helperText="Código único de investigación (23 dígitos), con o sin guiones."
            autoComplete="off"
            spellCheck={false}
            slotProps={{ htmlInput: { sx: { fontFamily: 'var(--pm-font-mono)' } } }}
            {...register('numeroRadicado')}
          />
          <TextField
            fullWidth
            label="Delito"
            placeholder="Hurto calificado y agravado…"
            autoComplete="off"
            {...register('delito')}
          />
          <Controller
            name="etapaProcesal"
            control={control}
            render={({ field }) => (
              <TextField {...field} select fullWidth required label="Etapa procesal">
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
              <TextField {...field} select fullWidth required label="Estado">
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
            minRows={4}
            label="Resumen del caso"
            helperText="Hechos principales y estrategia. Lo usa el chat con IA como contexto."
            {...register('resumen')}
            sx={{ gridColumn: { md: '1 / -1' } }}
          />
        </GrupoCampos>

        <GrupoCampos titulo="Equipo">
          <Controller
            name="compartidosIds"
            control={control}
            render={({ field }) => {
              const seleccionados = (personas ?? []).filter((persona) => field.value.includes(persona.id));
              return (
                <Autocomplete
                  multiple
                  options={personas ?? []}
                  value={seleccionados}
                  getOptionLabel={(persona: Persona) => `${persona.nombre} ${persona.apellido} (${ROLE_LABELS[persona.rol]})`}
                  isOptionEqualToValue={(a, b) => a.id === b.id}
                  onChange={(_, nuevoValor) => field.onChange(nuevoValor.map((persona) => persona.id))}
                  noOptionsText="Sin coincidencias"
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
                      placeholder="Buscar abogado o asistente…"
                      helperText="Podrán ver el expediente y, si son abogados, editarlo."
                    />
                  )}
                  sx={{ gridColumn: { md: '1 / -1' } }}
                />
              );
            }}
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
