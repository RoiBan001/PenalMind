'use client';

import { IconButton, Tooltip } from '@mui/material';
import { useColorScheme } from '@mui/material/styles';
import DarkModeOutlined from '@mui/icons-material/DarkModeOutlined';
import LightModeOutlined from '@mui/icons-material/LightModeOutlined';

/** Alterna claro/oscuro; la eleccion se guarda y gana sobre la del sistema. */
export function SelectorTema() {
  const { mode, systemMode, setMode } = useColorScheme();
  // Antes de montar, mode es undefined: se renderiza el boton sin estado.
  const actual = mode === 'system' ? systemMode : mode;
  const siguiente = actual === 'dark' ? 'light' : 'dark';
  const etiqueta = siguiente === 'dark' ? 'Usar modo oscuro' : 'Usar modo claro';

  return (
    <Tooltip title={etiqueta}>
      <IconButton aria-label={etiqueta} onClick={() => setMode(siguiente)}>
        {actual === 'dark' ? <LightModeOutlined /> : <DarkModeOutlined />}
      </IconButton>
    </Tooltip>
  );
}
