'use client';

import { use, useState } from 'react';
import Link from 'next/link';
import { useRouter } from 'next/navigation';
import { isAxiosError } from 'axios';
import { zodResolver } from '@hookform/resolvers/zod';
import { useForm } from 'react-hook-form';
import {
  Alert,
  Box,
  Button,
  Chip,
  Dialog,
  DialogActions,
  DialogContent,
  DialogTitle,
  Paper,
  Stack,
  Typography,
} from '@mui/material';
import {
  useDeleteUsuario,
  useResetPasswordUsuario,
  useSetEnabledUsuario,
  useUsuarioQuery,
} from '@/hooks/use-usuarios';
import { ROLE_LABELS } from '@/types/role';
import { PasswordField } from '@/components/common/password-field';
import {
  resetPasswordDefaults,
  resetPasswordSchema,
  type ResetPasswordFormValues,
} from '@/schemas/usuario.schema';

function ResetPasswordDialog({
  usuarioId,
  open,
  onClose,
}: {
  usuarioId: string;
  open: boolean;
  onClose: () => void;
}) {
  const resetPassword = useResetPasswordUsuario(usuarioId);
  const [errorMessage, setErrorMessage] = useState<string | null>(null);
  const [success, setSuccess] = useState(false);
  const {
    register,
    handleSubmit,
    reset,
    formState: { errors },
  } = useForm<ResetPasswordFormValues>({
    resolver: zodResolver(resetPasswordSchema),
    defaultValues: resetPasswordDefaults,
  });

  const handleClose = () => {
    reset(resetPasswordDefaults);
    setErrorMessage(null);
    setSuccess(false);
    onClose();
  };

  return (
    <Dialog open={open} onClose={handleClose} fullWidth maxWidth="xs">
      <DialogTitle>Restablecer contraseña</DialogTitle>
      <Box
        component="form"
        onSubmit={handleSubmit(async (values) => {
          setErrorMessage(null);
          try {
            await resetPassword.mutateAsync(values.tempPassword);
            setSuccess(true);
          } catch (error) {
            setErrorMessage(
              isAxiosError(error)
                ? (error.response?.data?.message ?? 'No se pudo restablecer la contraseña.')
                : 'No se pudo restablecer la contraseña.',
            );
          }
        })}
      >
        <DialogContent sx={{ display: 'grid', gap: 2, pt: 1 }}>
          {success ? (
            <Alert severity="success">
              Contraseña actualizada. El usuario deberá cambiarla en su
              próximo inicio de sesión.
            </Alert>
          ) : (
            <>
              <Typography variant="body2" color="text.secondary">
                Define una contraseña temporal. Se le pedirá cambiarla la
                próxima vez que inicie sesión.
              </Typography>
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
            </>
          )}
        </DialogContent>
        <DialogActions>
          <Button onClick={handleClose}>
            {success ? 'Cerrar' : 'Cancelar'}
          </Button>
          {!success && (
            <Button
              type="submit"
              variant="contained"
              disabled={resetPassword.isPending}
            >
              {resetPassword.isPending ? 'Guardando...' : 'Restablecer'}
            </Button>
          )}
        </DialogActions>
      </Box>
    </Dialog>
  );
}

export default function UsuarioDetallePage({
  params,
}: {
  params: Promise<{ id: string }>;
}) {
  const { id } = use(params);
  const router = useRouter();
  const { data: usuario, isLoading, isError } = useUsuarioQuery(id);
  const setEnabled = useSetEnabledUsuario(id);
  const deleteUsuario = useDeleteUsuario();
  const [resetDialogOpen, setResetDialogOpen] = useState(false);
  const [errorMessage, setErrorMessage] = useState<string | null>(null);

  if (isLoading) {
    return <Typography color="text.secondary">Cargando usuario...</Typography>;
  }
  if (isError || !usuario) {
    return <Typography color="error">No se encontró el usuario.</Typography>;
  }

  return (
    <Box>
      <Stack
        direction={{ xs: 'column', sm: 'row' }}
        spacing={2}
        sx={{
          mb: 3,
          justifyContent: 'space-between',
          alignItems: { xs: 'flex-start', sm: 'center' },
        }}
      >
        <Box>
          <Typography variant="h4" sx={{ fontWeight: 600 }}>
            {usuario.username}
          </Typography>
          {usuario.persona && (
            <Typography
              component={Link}
              href={`/personas/${usuario.personaId}`}
              variant="body2"
              color="text.secondary"
              sx={{ textDecoration: 'none', '&:hover': { textDecoration: 'underline' } }}
            >
              {usuario.persona.nombre} {usuario.persona.apellido}
            </Typography>
          )}
        </Box>
        <Stack direction="row" spacing={1}>
          <Button component={Link} href="/usuarios" variant="outlined">
            Volver
          </Button>
          <Button variant="outlined" onClick={() => setResetDialogOpen(true)}>
            Restablecer contraseña
          </Button>
          <Button
            variant="outlined"
            disabled={setEnabled.isPending}
            onClick={() => setEnabled.mutate(!usuario.enabled)}
          >
            {usuario.enabled ? 'Desactivar' : 'Activar'}
          </Button>
          <Button
            color="error"
            variant="outlined"
            disabled={deleteUsuario.isPending}
            onClick={async () => {
              if (
                !confirm(
                  '¿Eliminar esta cuenta de usuario? Esto la borra también de Keycloak.',
                )
              ) {
                return;
              }
              setErrorMessage(null);
              try {
                await deleteUsuario.mutateAsync(id);
                router.push('/usuarios');
              } catch (error) {
                setErrorMessage(
                  isAxiosError(error)
                    ? (error.response?.data?.message ?? 'No se pudo eliminar el usuario.')
                    : 'No se pudo eliminar el usuario.',
                );
              }
            }}
          >
            Eliminar
          </Button>
        </Stack>
      </Stack>

      {errorMessage && (
        <Alert severity="error" sx={{ mb: 3 }}>
          {errorMessage}
        </Alert>
      )}

      <Paper variant="outlined" sx={{ p: { xs: 2, sm: 4 } }}>
        <Box
          sx={{
            display: 'grid',
            gridTemplateColumns: { xs: '1fr', md: '1fr 1fr' },
            gap: 3,
          }}
        >
          <Box>
            <Typography variant="caption" color="text.secondary">
              Estado
            </Typography>
            <Box sx={{ mt: 0.5 }}>
              <Chip
                label={usuario.enabled ? 'Activo' : 'Inactivo'}
                size="small"
                color={usuario.enabled ? 'success' : 'default'}
              />
            </Box>
          </Box>
          {usuario.persona && (
            <Box>
              <Typography variant="caption" color="text.secondary">
                Rol
              </Typography>
              <Typography variant="body1">
                {ROLE_LABELS[usuario.persona.rol]}
              </Typography>
            </Box>
          )}
        </Box>
      </Paper>

      <ResetPasswordDialog
        usuarioId={id}
        open={resetDialogOpen}
        onClose={() => setResetDialogOpen(false)}
      />
    </Box>
  );
}
