import { Box } from '@mui/material';

/** Enlace para saltar la navegacion con teclado; visible solo al recibir foco. */
export function SaltarContenido() {
  return (
    <Box
      component="a"
      href="#contenido"
      sx={{
        position: 'fixed',
        top: 8,
        left: 8,
        zIndex: 'tooltip',
        px: 2,
        py: 1,
        borderRadius: 'var(--pm-radius-md)',
        bgcolor: 'var(--pm-tinta)',
        color: 'var(--pm-sobre-tinta)',
        fontWeight: 600,
        textDecoration: 'none',
        // Oculto con clip (no con transform) para que no asome al hacer
        // scroll ni en capturas; vuelve a su caja al recibir foco.
        clipPath: 'inset(50%)',
        width: 1,
        height: 1,
        overflow: 'hidden',
        whiteSpace: 'nowrap',
        '&:focus-visible': {
          clipPath: 'none',
          width: 'auto',
          height: 'auto',
          outline: '2px solid var(--pm-foco)',
          outlineOffset: 2,
        },
      }}
    >
      Saltar al contenido
    </Box>
  );
}
