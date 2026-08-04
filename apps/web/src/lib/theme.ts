import { createTheme } from '@mui/material/styles';

// Paleta neutral-900 para que los componentes de MUI combinen con el resto
// de la UI (Tailwind), que ya usa bg-neutral-900 como color de acento.
export const theme = createTheme({
  palette: {
    primary: { main: '#171717' },
    error: { main: '#dc2626' },
  },
  shape: {
    borderRadius: 6,
  },
  typography: {
    fontFamily:
      'ui-sans-serif, system-ui, -apple-system, Segoe UI, Roboto, Arial, sans-serif',
  },
  components: {
    MuiButton: {
      defaultProps: { disableElevation: true },
      styleOverrides: {
        root: { textTransform: 'none', fontWeight: 600 },
      },
    },
  },
});
