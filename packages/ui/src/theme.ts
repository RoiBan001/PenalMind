import type { ElementType } from 'react';
import { createTheme, type Shadows } from '@mui/material/styles';

// Toda la paleta apunta a las variables de tokens.css. Con
// cssVariables.nativeColor MUI calcula hover/alpha con color-mix() del
// navegador en lugar de manipular hexadecimales en JS, asi que acepta
// var(--pm-…) como color. El cambio claro/oscuro lo hace tokens.css con
// [data-theme="dark"]; MUI solo necesita saber el modo para sus defaults.
const v = (token: string) => `var(--pm-${token})`;

const paleta = {
  primary: {
    main: v('tinta'),
    dark: v('tinta-hover'),
    light: v('tinta-sutil'),
    contrastText: v('sobre-tinta'),
  },
  secondary: {
    main: v('laton'),
    dark: v('laton'),
    light: v('laton-sutil'),
    contrastText: v('superficie'),
  },
  error: {
    main: v('error'),
    dark: v('error'),
    light: v('error-sutil'),
    contrastText: v('superficie'),
  },
  warning: {
    main: v('advertencia'),
    dark: v('advertencia'),
    light: v('advertencia-sutil'),
    contrastText: v('superficie'),
  },
  success: {
    main: v('exito'),
    dark: v('exito'),
    light: v('exito-sutil'),
    contrastText: v('superficie'),
  },
  info: {
    main: v('info'),
    dark: v('info'),
    light: v('info-sutil'),
    contrastText: v('superficie'),
  },
  text: {
    primary: v('texto'),
    secondary: v('texto-secundario'),
    disabled: v('texto-deshabilitado'),
  },
  background: { default: v('lienzo'), paper: v('superficie') },
  divider: v('borde'),
  action: {
    hover: v('hover'),
    selected: v('tinta-sutil'),
    disabled: v('texto-deshabilitado'),
    disabledBackground: v('superficie-hundida'),
  },
};

// Elevacion: 1 para menus y popovers, 2 para dialogos. Todo lo demas es
// plano con borde (ver docs/design-system.md, "Elevacion").
const sombras = Array.from({ length: 25 }, (_, i) =>
  i === 0 ? 'none' : i < 8 ? v('sombra-1') : v('sombra-2'),
) as Shadows;

const focoVisible = {
  outline: `2px solid ${v('foco')}`,
  outlineOffset: 2,
};

export function crearTema({ linkComponent }: { linkComponent?: ElementType } = {}) {
  return createTheme({
    cssVariables: {
      colorSchemeSelector: 'data-theme',
      nativeColor: true,
    },
    colorSchemes: {
      light: { palette: paleta },
      dark: { palette: paleta },
    },
    shadows: sombras,
    // MUI necesita un numero para sus calculos; coincide con --pm-radius-md.
    shape: { borderRadius: 5 },
    typography: {
      fontFamily: v('font-ui'),
      h1: { fontSize: v('text-2xl'), fontWeight: 600, lineHeight: v('leading-tight') },
      h2: { fontSize: v('text-xl'), fontWeight: 600, lineHeight: v('leading-tight') },
      h3: { fontSize: v('text-lg'), fontWeight: 600, lineHeight: v('leading-tight') },
      h4: { fontSize: v('text-md'), fontWeight: 600, lineHeight: v('leading-tight') },
      h5: { fontSize: v('text-md'), fontWeight: 600, lineHeight: v('leading-tight') },
      h6: { fontSize: v('text-md'), fontWeight: 600, lineHeight: v('leading-tight') },
      subtitle1: { fontSize: v('text-md'), fontWeight: 500 },
      subtitle2: { fontSize: v('text-sm'), fontWeight: 600 },
      body1: { fontSize: v('text-md'), lineHeight: v('leading-ui') },
      body2: { fontSize: v('text-sm'), lineHeight: v('leading-ui') },
      caption: { fontSize: v('text-xs'), lineHeight: v('leading-ui') },
      overline: { fontSize: v('text-xs'), textTransform: 'none', letterSpacing: 0 },
      button: { fontSize: v('text-md'), fontWeight: 600, textTransform: 'none' },
    },
    components: {
      MuiCssBaseline: {
        styleOverrides: {
          body: {
            WebkitFontSmoothing: 'antialiased',
            MozOsxFontSmoothing: 'grayscale',
            touchAction: 'manipulation',
          },
          '::selection': { background: v('tinta-sutil') },
        },
      },
      MuiButtonBase: {
        defaultProps: { disableRipple: true, LinkComponent: linkComponent },
        styleOverrides: { root: { '&.Mui-focusVisible': focoVisible } },
      },
      MuiButton: {
        defaultProps: { disableElevation: true },
        styleOverrides: {
          root: {
            borderRadius: v('radius-md'),
            minHeight: v('alto-control'),
            paddingInline: v('space-4'),
            transition: `background-color ${v('dur-rapida')} ${v('ease')}, border-color ${v('dur-rapida')} ${v('ease')}`,
          },
          sizeSmall: {
            minHeight: v('alto-control-sm'),
            paddingInline: v('space-3'),
            fontSize: v('text-sm'),
          },
        },
        variants: [
          // "Outlined" es el boton secundario: texto neutro, borde de control.
          {
            props: { variant: 'outlined', color: 'primary' },
            style: {
              color: v('texto'),
              borderColor: v('borde-control'),
              backgroundColor: v('superficie'),
              '&:hover': { backgroundColor: v('hover'), borderColor: v('texto-secundario') },
            },
          },
          {
            props: { variant: 'outlined', color: 'error' },
            style: {
              borderColor: v('error'),
              backgroundColor: v('superficie'),
              '&:hover': { backgroundColor: v('error-sutil'), borderColor: v('error') },
            },
          },
          {
            props: { variant: 'text', color: 'primary' },
            style: { '&:hover': { backgroundColor: v('tinta-sutil') } },
          },
          {
            props: { variant: 'contained', color: 'primary' },
            style: { '&:hover': { backgroundColor: v('tinta-hover') } },
          },
        ],
      },
      MuiIconButton: {
        styleOverrides: {
          root: {
            borderRadius: v('radius-md'),
            minWidth: v('tactil-min'),
            minHeight: v('tactil-min'),
          },
        },
      },
      MuiLink: {
        defaultProps: { component: linkComponent, underline: 'hover' },
        styleOverrides: {
          root: {
            color: v('tinta'),
            fontWeight: 500,
            borderRadius: v('radius-sm'),
            '&:focus-visible': focoVisible,
          },
        },
      },
      MuiOutlinedInput: {
        styleOverrides: {
          root: {
            borderRadius: v('radius-md'),
            backgroundColor: v('superficie'),
            '& .MuiOutlinedInput-notchedOutline': { borderColor: v('borde-control') },
            '&:hover .MuiOutlinedInput-notchedOutline': { borderColor: v('texto-secundario') },
            '&.Mui-focused .MuiOutlinedInput-notchedOutline': {
              borderColor: v('tinta'),
              borderWidth: 2,
            },
            '&.Mui-error .MuiOutlinedInput-notchedOutline': {
              borderColor: v('error'),
              borderWidth: 2,
            },
            '&.Mui-disabled': { backgroundColor: v('superficie-hundida') },
            '&.Mui-disabled .MuiOutlinedInput-notchedOutline': { borderColor: v('borde') },
          },
          input: { '&::placeholder': { color: v('texto-placeholder'), opacity: 1 } },
        },
      },
      MuiInputLabel: {
        styleOverrides: { asterisk: { color: v('error') } },
      },
      MuiFormLabel: {
        styleOverrides: { asterisk: { color: v('error') } },
      },
      MuiFormHelperText: {
        styleOverrides: { root: { marginInline: 0, marginTop: v('space-1') } },
      },
      MuiPaper: {
        defaultProps: { elevation: 0 },
        styleOverrides: {
          root: { backgroundImage: 'none' },
          outlined: { borderColor: v('borde'), borderRadius: v('radius-lg') },
        },
      },
      MuiMenu: {
        styleOverrides: { paper: { boxShadow: v('sombra-1'), border: `1px solid ${v('borde')}` } },
      },
      MuiPopover: {
        styleOverrides: { paper: { boxShadow: v('sombra-1') } },
      },
      MuiAutocomplete: {
        styleOverrides: { paper: { boxShadow: v('sombra-1'), border: `1px solid ${v('borde')}` } },
      },
      MuiDialog: {
        styleOverrides: {
          paper: { borderRadius: v('radius-lg'), boxShadow: v('sombra-2') },
        },
      },
      MuiDialogTitle: {
        styleOverrides: { root: { fontSize: v('text-lg'), fontWeight: 600 } },
      },
      MuiBackdrop: {
        styleOverrides: {
          root: { '&:not(.MuiBackdrop-invisible)': { backgroundColor: v('scrim') } },
        },
      },
      MuiTableCell: {
        styleOverrides: {
          root: {
            borderColor: v('borde'),
            fontSize: v('text-sm'),
            paddingBlock: v('space-2'),
            paddingInline: v('space-3'),
          },
          head: {
            fontWeight: 600,
            color: v('texto-secundario'),
            backgroundColor: v('superficie-hundida'),
            whiteSpace: 'nowrap',
          },
        },
      },
      MuiTableRow: {
        styleOverrides: { hover: { '&:hover': { backgroundColor: v('hover') } } },
      },
      MuiChip: {
        styleOverrides: {
          root: { borderRadius: v('radius-sm'), fontWeight: 600, fontSize: v('text-xs') },
        },
      },
      MuiAlert: {
        styleOverrides: {
          root: { borderRadius: v('radius-md') },
        },
        variants: (['error', 'warning', 'success', 'info'] as const).map((severity) => {
          const token = { error: 'error', warning: 'advertencia', success: 'exito', info: 'info' }[severity];
          return {
            props: { variant: 'standard' as const, severity },
            style: {
              color: v('texto'),
              backgroundColor: v(`${token}-sutil`),
              '& .MuiAlert-icon': { color: v(token) },
            },
          };
        }),
      },
      MuiTabs: {
        styleOverrides: {
          root: { borderBottom: `1px solid ${v('borde')}`, minHeight: v('tactil-min') },
          indicator: { backgroundColor: v('tinta') },
        },
      },
      MuiTab: {
        styleOverrides: {
          root: {
            textTransform: 'none',
            fontWeight: 500,
            minHeight: v('tactil-min'),
            color: v('texto-secundario'),
            '&.Mui-selected': { color: v('tinta'), fontWeight: 600 },
          },
        },
      },
      MuiSkeleton: {
        styleOverrides: { root: { backgroundColor: v('superficie-hundida') } },
      },
      MuiDrawer: {
        styleOverrides: {
          paper: { backgroundColor: v('superficie'), borderColor: v('borde') },
        },
      },
      MuiTooltip: {
        styleOverrides: {
          tooltip: { fontSize: v('text-xs'), backgroundColor: v('texto'), color: v('superficie') },
        },
      },
    },
  });
}
