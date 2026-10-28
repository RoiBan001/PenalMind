import type { ReactNode } from 'react';
import Box from '@mui/material/Box';
import InputAdornment from '@mui/material/InputAdornment';
import TextField, { type TextFieldProps } from '@mui/material/TextField';
import SearchOutlined from '@mui/icons-material/SearchOutlined';

/**
 * Texto juridico largo (sentencias, resumenes, texto extraido, informes de
 * IA): serif de lectura, 68 caracteres por linea, interlineado amplio.
 * `preservarSaltos` respeta los saltos de linea del documento original.
 */
export function LecturaJuridica({
  children,
  preservarSaltos = false,
  desplazable = false,
  etiqueta,
}: {
  children: ReactNode;
  preservarSaltos?: boolean;
  /** Recuadro con altura maxima y scroll; queda enfocable por teclado. */
  desplazable?: boolean;
  etiqueta?: string;
}) {
  return (
    <Box
      tabIndex={desplazable ? 0 : undefined}
      role={desplazable ? 'region' : undefined}
      aria-label={desplazable ? etiqueta : undefined}
      sx={{
        fontFamily: 'var(--pm-font-lectura)',
        fontSize: 'var(--pm-text-lg)',
        lineHeight: 'var(--pm-leading-lectura)',
        color: 'var(--pm-texto)',
        maxWidth: 'var(--pm-medida-lectura)',
        whiteSpace: preservarSaltos ? 'pre-wrap' : undefined,
        overflowWrap: 'anywhere',
        ...(desplazable && {
          maxWidth: 'none',
          maxHeight: 480,
          overflowY: 'auto',
          overscrollBehavior: 'contain',
          p: { xs: 2, sm: 3 },
          border: '1px solid var(--pm-borde)',
          borderRadius: 'var(--pm-radius-lg)',
          bgcolor: 'var(--pm-superficie)',
          '& > *': { maxWidth: 'var(--pm-medida-lectura)' },
          '&:focus-visible': { outline: '2px solid var(--pm-foco)', outlineOffset: 2 },
        }),
        '& p': { m: 0 },
        '& p + p': { mt: 1.5 },
      }}
    >
      {children}
    </Box>
  );
}

/** Campo de busqueda de un listado, con icono y etiqueta accesible. */
export function CampoBusqueda(props: TextFieldProps & { etiqueta: string }) {
  const { etiqueta, slotProps, ...resto } = props;
  return (
    <TextField
      type="search"
      size="small"
      autoComplete="off"
      label={etiqueta}
      {...resto}
      slotProps={{
        ...slotProps,
        input: {
          startAdornment: (
            <InputAdornment position="start">
              <SearchOutlined aria-hidden fontSize="small" />
            </InputAdornment>
          ),
        },
      }}
    />
  );
}
