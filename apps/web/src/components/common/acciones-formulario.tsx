'use client';

import { useEffect, useState } from 'react';
import { useRouter } from 'next/navigation';
import { Alert, Box, Button, Typography } from '@mui/material';
import { ConfirmDialog } from '@penalmind/ui';

/**
 * Avisa al cerrar la pestaña o recargar con cambios sin guardar. La
 * navegacion interna la cubre el boton Cancelar de AccionesFormulario.
 */
export function useAvisoCambiosSinGuardar(activo: boolean) {
  useEffect(() => {
    if (!activo) return;
    const alSalir = (e: BeforeUnloadEvent) => {
      e.preventDefault();
    };
    window.addEventListener('beforeunload', alSalir);
    return () => window.removeEventListener('beforeunload', alSalir);
  }, [activo]);
}

/**
 * Pie estandar de todo formulario: error del servidor, boton principal con
 * estado de envio, Cancelar (con confirmacion si hay cambios) y la nota de
 * campos obligatorios.
 */
export function AccionesFormulario({
  etiquetaEnviar,
  enviando,
  hayCambios,
  cancelarHref,
  errorServidor,
}: {
  etiquetaEnviar: string;
  enviando: boolean;
  hayCambios: boolean;
  cancelarHref: string;
  errorServidor?: string | null;
}) {
  const router = useRouter();
  const [confirmar, setConfirmar] = useState(false);
  useAvisoCambiosSinGuardar(hayCambios && !enviando);

  return (
    <Box sx={{ gridColumn: '1 / -1', display: 'grid', gap: 2 }}>
      {errorServidor && (
        <Alert severity="error" role="alert">
          {errorServidor}
        </Alert>
      )}
      <Box sx={{ display: 'flex', gap: 1, flexWrap: 'wrap', alignItems: 'center' }}>
        <Button type="submit" variant="contained" disabled={enviando}>
          {enviando ? 'Guardando…' : etiquetaEnviar}
        </Button>
        <Button
          variant="outlined"
          disabled={enviando}
          onClick={() => (hayCambios ? setConfirmar(true) : router.push(cancelarHref))}
        >
          Cancelar
        </Button>
        <Typography variant="caption" color="text.secondary" sx={{ ml: { sm: 'auto' } }}>
          Los campos con <Box component="span" sx={{ color: 'var(--pm-error)' }} aria-hidden>*</Box> son obligatorios.
        </Typography>
      </Box>
      <ConfirmDialog
        open={confirmar}
        titulo="¿Descartar los cambios?"
        descripcion="Lo que escribiste en este formulario no se guardará."
        etiquetaConfirmar="Descartar cambios"
        onCerrar={() => setConfirmar(false)}
        onConfirmar={() => router.push(cancelarHref)}
      />
    </Box>
  );
}
