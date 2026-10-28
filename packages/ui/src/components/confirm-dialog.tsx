import type { ReactNode } from 'react';
import Alert from '@mui/material/Alert';
import Button from '@mui/material/Button';
import Dialog from '@mui/material/Dialog';
import DialogActions from '@mui/material/DialogActions';
import DialogContent from '@mui/material/DialogContent';
import DialogContentText from '@mui/material/DialogContentText';
import DialogTitle from '@mui/material/DialogTitle';

/**
 * Confirmacion de acciones destructivas o irreversibles. El titulo nombra
 * el registro, la descripcion dice que mas se pierde y el boton repite el
 * verbo ("Eliminar expediente"), nunca "Aceptar".
 */
export function ConfirmDialog({
  open,
  titulo,
  descripcion,
  etiquetaConfirmar,
  destructivo = true,
  cargando = false,
  error,
  onConfirmar,
  onCerrar,
}: {
  open: boolean;
  titulo: string;
  descripcion: ReactNode;
  etiquetaConfirmar: string;
  destructivo?: boolean;
  cargando?: boolean;
  error?: string | null;
  onConfirmar: () => void;
  onCerrar: () => void;
}) {
  return (
    <Dialog
      open={open}
      onClose={cargando ? undefined : onCerrar}
      aria-labelledby="confirmar-titulo"
      aria-describedby="confirmar-descripcion"
      fullWidth
      maxWidth="xs"
      slotProps={{ paper: { sx: { overscrollBehavior: 'contain' } } }}
    >
      <DialogTitle id="confirmar-titulo" sx={{ overflowWrap: 'anywhere' }}>
        {titulo}
      </DialogTitle>
      <DialogContent>
        <DialogContentText id="confirmar-descripcion">{descripcion}</DialogContentText>
        {error && (
          <Alert severity="error" sx={{ mt: 2 }}>
            {error}
          </Alert>
        )}
      </DialogContent>
      <DialogActions sx={{ px: 3, pb: 2.5 }}>
        <Button variant="outlined" onClick={onCerrar} disabled={cargando}>
          Cancelar
        </Button>
        <Button
          variant="contained"
          color={destructivo ? 'error' : 'primary'}
          onClick={onConfirmar}
          disabled={cargando}
        >
          {cargando ? 'Procesando…' : etiquetaConfirmar}
        </Button>
      </DialogActions>
    </Dialog>
  );
}
