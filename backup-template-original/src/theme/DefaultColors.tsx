import { CoresTema, coresClaro, coresEscuro } from './tema';

// Monta a paleta do MUI a partir dos tokens do padrão "apps do zero" (src/theme/tema.ts).
const montarPaleta = (c: CoresTema) => ({
  primary: {
    main: c.green,
    light: c.greenSoft,
    dark: c.greenHover,
    contrastText: c.onGreen,
  },
  secondary: {
    main: c.inkMuted,
    light: c.surface2,
    dark: c.ink,
    contrastText: c.bg,
  },
  success: {
    main: c.green,
    light: c.greenSoft,
    dark: c.greenHover,
    contrastText: c.onGreen,
  },
  info: {
    main: c.info,
    light: c.surface2,
    dark: c.info,
    contrastText: c.bg,
  },
  error: {
    main: c.danger,
    light: c.surface2,
    dark: c.danger,
    contrastText: c.bg,
  },
  warning: {
    main: c.warning,
    light: c.surface2,
    dark: c.warning,
    contrastText: c.bg,
  },
  purple: {
    A50: c.surface2,
    A100: c.info,
    A200: c.inkMuted,
  },
  grey: {
    100: c.surface2,
    200: c.line,
    300: c.lineStrong,
    400: c.inkMuted,
    500: c.inkMuted,
    600: c.ink,
  },
  text: {
    primary: c.ink,
    secondary: c.inkMuted,
  },
  action: {
    disabledBackground: c.surface2,
    hoverOpacity: 0.02,
    hover: c.surface2,
  },
  divider: c.line,
  background: {
    default: c.bg,
    dark: c.bg,
    paper: c.surface,
  },
});

const baselightTheme = {
  direction: 'ltr',
  palette: montarPaleta(coresClaro),
};

const baseDarkTheme = {
  direction: 'ltr',
  palette: montarPaleta(coresEscuro),
};

export { baseDarkTheme, baselightTheme };
