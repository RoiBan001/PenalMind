'use client';

import { use, useState } from 'react';
import { useRouter } from 'next/navigation';
import { isAxiosError } from 'axios';
import { zodResolver } from '@hookform/resolvers/zod';
import { useForm } from 'react-hook-form';
import { Box, Paper, TextField } from '@mui/material';
import { CargandoDetalle, ErrorCarga, PageHeader } from '@penalmind/ui';
import { usePersonaQuery } from '@/hooks/use-personas';
import { useLinkUsuario } from '@/hooks/use-usuarios';
import { PasswordField } from '@/components/common/password-field';
import { AccionesFormulario } from '@/components/common/acciones-formulario';
import { ROLE_LABELS } from '@/types/role';
import {
  vincularUsuarioDefaults,
  vincularUsuarioSchema,
  type VincularUsuarioFormValues,
} from '@/schemas/usuario.schema';

export default function VincularCuentaPage({
  params,
}: {
  params: Promise<{ id: string }>;
}) {
  const { id } = use(params);
  const router = useRouter();
  const { data: persona, isLoading, isError, refetch } = usePersonaQuery(id);
  const linkUsuario = useLinkUsuario(id);
  const [errorMessage, setErrorMessage] = useState<string | null>(null);

  const {
    register,
    handleSubmit,
    formState: { errors, isDirty },
  } = useForm<VincularUsuarioFormValues>({
    resolver: zodResolver(vincularUsuarioSchema),
    defaultValues: vincularUsuarioDefaults,
  });

  if (isLoading) return <CargandoDetalle etiqueta="Cargando persona…" />;
  if (isError || !persona) {
    return <ErrorCarga titulo="No se pudo cargar la persona." onReintentar={() => refetch()} />;
  }

  const nombre = `${persona.nombre} ${persona.apellido}`;

  return (
    <Box>
      <PageHeader
        migas={[
          { label: 'Personas', href: '/personas' },
          { label: nombre, href: `/personas/${id}` },
          { label: 'Vincular cuenta' },
        ]}
        titulo="Vincular cuenta de acceso"
        descripcion={`Se creará un usuario para ${nombre} (${persona.correo}) con el rol ${ROLE_LABELS[persona.rol].toLowerCase()}. Deberá cambiar la contraseña en su primer inicio de sesión.`}
      />

      <Paper variant="outlined" sx={{ p: { xs: 2, sm: 4 } }}>
        <Box
          component="form"
          noValidate
          onSubmit={handleSubmit(async (values) => {
            setErrorMessage(null);
            try {
              const usuario = await linkUsuario.mutateAsync({
                username: values.username,
                tempPassword: values.tempPassword,
              });
              router.push(`/usuarios/${usuario.id}`);
            } catch (error) {
              setErrorMessage(
                isAxiosError(error)
                  ? (error.response?.data?.message ?? 'No se pudo vincular la cuenta.')
                  : 'No se pudo vincular la cuenta.',
              );
            }
          })}
          sx={{ display: 'grid', gap: 2.5, maxWidth: 480 }}
        >
          <TextField
            fullWidth
            required
            label="Nombre de usuario"
            autoComplete="off"
            spellCheck={false}
            slotProps={{ htmlInput: { autoCapitalize: 'none' } }}
            {...register('username')}
            error={Boolean(errors.username)}
            helperText={errors.username?.message ?? 'Con este nombre iniciará sesión, por ejemplo javier.uribe.'}
          />
          <PasswordField
            fullWidth
            required
            label="Contraseña temporal"
            autoComplete="new-password"
            {...register('tempPassword')}
            error={Boolean(errors.tempPassword)}
            helperText={errors.tempPassword?.message}
          />
          <PasswordField
            fullWidth
            required
            label="Confirmar contraseña"
            autoComplete="new-password"
            {...register('confirmPassword')}
            error={Boolean(errors.confirmPassword)}
            helperText={errors.confirmPassword?.message}
          />

          <AccionesFormulario
            etiquetaEnviar="Vincular cuenta"
            enviando={linkUsuario.isPending}
            hayCambios={isDirty}
            cancelarHref={`/personas/${id}`}
            errorServidor={errorMessage}
          />
        </Box>
      </Paper>
    </Box>
  );
}
