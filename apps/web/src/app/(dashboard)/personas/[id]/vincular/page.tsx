'use client';

import { use, useState } from 'react';
import { useRouter } from 'next/navigation';
import { isAxiosError } from 'axios';
import { zodResolver } from '@hookform/resolvers/zod';
import { useForm } from 'react-hook-form';
import {
  Alert,
  Box,
  Button,
  Paper,
  TextField,
  Typography,
} from '@mui/material';
import { usePersonaQuery } from '@/hooks/use-personas';
import { useLinkUsuario } from '@/hooks/use-usuarios';
import { PasswordField } from '@/components/common/password-field';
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
  const { data: persona, isLoading, isError } = usePersonaQuery(id);
  const linkUsuario = useLinkUsuario(id);
  const [errorMessage, setErrorMessage] = useState<string | null>(null);

  const {
    register,
    handleSubmit,
    formState: { errors },
  } = useForm<VincularUsuarioFormValues>({
    resolver: zodResolver(vincularUsuarioSchema),
    defaultValues: vincularUsuarioDefaults,
  });

  if (isLoading) {
    return <Typography color="text.secondary">Cargando persona...</Typography>;
  }
  if (isError || !persona) {
    return <Typography color="error">No se encontró la persona.</Typography>;
  }

  return (
    <Box>
      <Typography variant="h4" sx={{ fontWeight: 600, mb: 1 }}>
        Vincular cuenta
      </Typography>
      <Typography color="text.secondary" sx={{ mb: 3 }}>
        Se creará un usuario en Keycloak para {persona.nombre}{' '}
        {persona.apellido} ({persona.correo}) con el rol de{' '}
        {persona.rol}. Deberá cambiar la contraseña en su primer inicio de
        sesión.
      </Typography>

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
          sx={{ display: 'grid', gap: 3, maxWidth: 480 }}
        >
          <TextField
            fullWidth
            label="Nombre de usuario"
            {...register('username')}
            error={Boolean(errors.username)}
            helperText={errors.username?.message}
          />
          <PasswordField
            fullWidth
            label="Contraseña temporal"
            {...register('tempPassword')}
            error={Boolean(errors.tempPassword)}
            helperText={errors.tempPassword?.message}
          />
          <PasswordField
            fullWidth
            label="Confirmar contraseña"
            {...register('confirmPassword')}
            error={Boolean(errors.confirmPassword)}
            helperText={errors.confirmPassword?.message}
          />

          {errorMessage && <Alert severity="error">{errorMessage}</Alert>}

          <Box>
            <Button
              type="submit"
              variant="contained"
              disabled={linkUsuario.isPending}
            >
              {linkUsuario.isPending ? 'Vinculando...' : 'Vincular cuenta'}
            </Button>
          </Box>
        </Box>
      </Paper>
    </Box>
  );
}
