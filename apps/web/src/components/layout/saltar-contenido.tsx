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
        transform: 'translateY(-200%)',
        '&:focus-visible': {
          transform: 'none',
          outline: '2px solid var(--pm-foco)',
          outlineOffset: 2,
        },
      }}
    >
      Saltar al contenido
    </Box>
  );
}
