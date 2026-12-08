import { createTheme } from '@mui/material/styles';

export const tokens = {
  paper: '#EEF3F1',
  surface: '#FFFFFF',
  ink: '#14262B',
  muted: '#55676C',
  line: '#D7E1DD',
  primary: '#0B6B63',
  income: '#13774A',
  expense: '#B4372F',
  rateBg: '#FFF0C7',
  rateInk: '#644500',
};

const display = '"Bricolage Grotesque Variable", "Figtree Variable", system-ui, sans-serif';
const body = '"Figtree Variable", system-ui, -apple-system, "Segoe UI", sans-serif';

export const theme = createTheme({
  palette: {
    mode: 'light',
    background: { default: tokens.paper, paper: tokens.surface },
    text: { primary: tokens.ink, secondary: tokens.muted },
    primary: { main: tokens.primary, contrastText: '#FFFFFF' },
    success: { main: tokens.income },
    error: { main: tokens.expense },
    divider: tokens.line,
  },
  shape: { borderRadius: 10 },
  typography: {
    fontFamily: body,
    fontSize: 15,
    h1: { fontFamily: display, fontSize: '1.75rem', fontWeight: 700, letterSpacing: '-0.02em', lineHeight: 1.15 },
    h2: { fontFamily: display, fontSize: '1.125rem', fontWeight: 650, letterSpacing: '-0.01em', lineHeight: 1.25 },
    body1: { fontSize: '1rem', lineHeight: 1.45 },
    body2: { fontSize: '0.875rem', lineHeight: 1.4 },
    button: { textTransform: 'none', fontWeight: 600, fontSize: '1rem' },
  },
  components: {
    MuiCssBaseline: {
      styleOverrides: {
        body: { WebkitTapHighlightColor: 'transparent' },
        '@media (prefers-reduced-motion: reduce)': {
          '*': { animationDuration: '0.01ms !important', transitionDuration: '0.01ms !important' },
        },
      },
    },
    MuiPaper: { defaultProps: { elevation: 0 } },
    MuiButton: {
      defaultProps: { disableElevation: true },
      styleOverrides: { sizeLarge: { minHeight: 50 } },
    },
    MuiTextField: { defaultProps: { fullWidth: true } },
    // 16px evita que iOS haga zoom al enfocar un campo
    MuiInputBase: { styleOverrides: { input: { fontSize: '1rem' } } },
    MuiOutlinedInput: { styleOverrides: { root: { backgroundColor: tokens.surface } } },
    MuiBottomNavigationAction: {
      styleOverrides: { label: { fontSize: '0.75rem', '&.Mui-selected': { fontSize: '0.75rem', fontWeight: 600 } } },
    },
  },
});

/** Estilo para cifras: fuente de títulos con números tabulares para que alineen. */
export const figures = { fontFamily: display, fontVariantNumeric: 'tabular-nums', letterSpacing: '-0.01em' } as const;
