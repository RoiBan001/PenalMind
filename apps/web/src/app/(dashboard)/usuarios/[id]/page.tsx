'use client';

import { use, useState } from 'react';
import { useRouter } from 'next/navigation';
import { zodResolver } from '@hookform/resolvers/zod';
import { useForm } from 'react-hook-form';
import {
  Alert,
  Box,
  Button,
  Dialog,
  DialogActions,
  DialogContent,
  DialogTitle,
  Link,
  Paper,
  Typography,
} from '@mui/material';
import {
  CargandoDetalle,
  ConfirmDialog,
  DatosLista,
  ErrorCarga,
  Etiqueta,
  PageHeader,
} from '@penalmind/ui';
import {
  useDeleteUsuario,
  useResetPasswordUsuario,
  useSetEnabledUsuario,
  useUsuarioQuery,
} from '@/hooks/use-usuarios';
import { ROLE_LABELS } from '@/types/role';
import { mensajeError } from '@/lib/estados';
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
    <Dialog open={open} onClose={resetPassword.isPending ? undefined : handleClose} fullWidth maxWidth="xs">
      <DialogTitle>Restablecer contraseña</DialogTitle>
      <Box
        component="form"
        noValidate
        onSubmit={handleSubmit(async (values) => {
          setErrorMessage(null);
          try {
            await resetPassword.mutateAsync(values.tempPassword);
            setSuccess(true);
          } catch (error) {
            setErrorMessage(mensajeError(error, 'No se pudo restablecer la contraseña. Inténtalo de nuevo.'));
          }
        })}
      >
        <DialogContent sx={{ display: 'grid', gap: 2, pt: '8px !important' }}>
          {success ? (
            <Alert severity="success" role="status">
              Contraseña restablecida. La persona deberá cambiarla en su próximo inicio de sesión.
            </Alert>
          ) : (
            <>
              <Typography variant="body2" color="text.secondary">
                Define una contraseña temporal. Se le pedirá cambiarla la próxima vez que inicie sesión.
              </Typography>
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
              {errorMessage && <Alert severity="error">{errorMessage}</Alert>}
            </>
          )}
        </DialogContent>
        <DialogActions sx={{ px: 3, pb: 2.5 }}>
          <Button variant="outlined" onClick={handleClose} disabled={resetPassword.isPending}>
            {success ? 'Cerrar' : 'Cancelar'}
          </Button>
          {!success && (
            <Button type="submit" variant="contained" disabled={resetPassword.isPending}>
              {resetPassword.isPending ? 'Guardando…' : 'Restablecer contraseña'}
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
  const { data: usuario, isLoading, isError, refetch } = useUsuarioQuery(id);
  const setEnabled = useSetEnabledUsuario(id);
  const deleteUsuario = useDeleteUsuario();
  const [resetDialogOpen, setResetDialogOpen] = useState(false);
  const [confirmar, setConfirmar] = useState<'eliminar' | 'desactivar' | null>(null);
  const [errorAccion, setErrorAccion] = useState<string | null>(null);

  if (isLoading) return <CargandoDetalle etiqueta="Cargando usuario…" />;
  if (isError || !usuario) {
    return <ErrorCarga titulo="No se pudo abrir la cuenta de usuario." onReintentar={() => refetch()} />;
  }

  const cerrar = () => {
    setConfirmar(null);
    setErrorAccion(null);
  };

  return (
    <Box>
      <PageHeader
        migas={[{ label: 'Usuarios', href: '/usuarios' }, { label: usuario.username }]}
        titulo={usuario.username}
        acciones={
          <>
            <Button variant="outlined" onClick={() => setResetDialogOpen(true)}>
              Restablecer contraseña
            </Button>
            <Button
              variant="outlined"
              disabled={setEnabled.isPending}
              onClick={() => (usuario.enabled ? setConfirmar('desactivar') : setEnabled.mutate(true))}
            >
              {usuario.enabled ? 'Desactivar' : setEnabled.isPending ? 'Activando…' : 'Activar'}
            </Button>
            <Button color="error" variant="outlined" onClick={() => setConfirmar('eliminar')}>
              Eliminar
            </Button>
          </>
        }
      >
        <Box sx={{ mt: 1 }}>
          <Etiqueta tono={usuario.enabled ? 'exito' : 'neutro'}>{usuario.enabled ? 'Activa' : 'Desactivada'}</Etiqueta>
        </Box>
      </PageHeader>

      <Paper variant="outlined" sx={{ p: { xs: 2.5, sm: 3 } }}>
        <DatosLista
          datos={[
            {
              label: 'Persona',
              valor: usuario.persona ? (
                <Link href={`/personas/${usuario.personaId}`}>
                  {usuario.persona.nombre} {usuario.persona.apellido}
                </Link>
              ) : undefined,
            },
            { label: 'Rol', valor: usuario.persona ? ROLE_LABELS[usuario.persona.rol] : undefined },
          ]}
        />
      </Paper>

      <ResetPasswordDialog usuarioId={id} open={resetDialogOpen} onClose={() => setResetDialogOpen(false)} />

      <ConfirmDialog
        open={confirmar === 'desactivar'}
        titulo={`¿Desactivar la cuenta ${usuario.username}?`}
        descripcion="No podrá iniciar sesión hasta que la vuelvas a activar. Sus datos y expedientes se conservan."
        etiquetaConfirmar="Desactivar cuenta"
        destructivo={false}
        cargando={setEnabled.isPending}
        error={errorAccion}
        onCerrar={cerrar}
        onConfirmar={async () => {
          try {
            await setEnabled.mutateAsync(false);
            cerrar();
          } catch (error) {
            setErrorAccion(mensajeError(error, 'No se pudo desactivar la cuenta.'));
          }
        }}
      />
      <ConfirmDialog
        open={confirmar === 'eliminar'}
        titulo={`¿Eliminar la cuenta ${usuario.username}?`}
        descripcion="También se borra de Keycloak y la persona perderá el acceso. Para un bloqueo temporal, usa Desactivar. Esta acción no se puede deshacer."
        etiquetaConfirmar="Eliminar cuenta"
        cargando={deleteUsuario.isPending}
        error={errorAccion}
        onCerrar={cerrar}
        onConfirmar={async () => {
          setErrorAccion(null);
          try {
            await deleteUsuario.mutateAsync(id);
            router.push('/usuarios');
          } catch (error) {
            setErrorAccion(mensajeError(error, 'No se pudo eliminar la cuenta.'));
          }
        }}
      />
    </Box>
  );
}
