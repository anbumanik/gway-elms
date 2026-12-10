import { createTheme } from '@mui/material/styles';

export const BLUE_PALETTE = {
  50: '#E5F0FF',
  100: '#CCE0FF',
  200: '#99C2FF',
  300: '#66A3FF',
  400: '#3385FF',
  500: '#0066FF',
  600: '#0052CC',
  700: '#003D99',
  800: '#002966',
  900: '#001433',
  950: '#000E24',
} as const;

const theme = createTheme({
  palette: {
    primary: {
      main: BLUE_PALETTE[500],
      dark: BLUE_PALETTE[600],
      light: BLUE_PALETTE[400],
      contrastText: '#ffffff',
    },
    secondary: {
      main: BLUE_PALETTE[800],
      dark: BLUE_PALETTE[900],
      light: BLUE_PALETTE[700],
      contrastText: '#ffffff',
    },
    error: {
      main: '#DC2626',
      dark: '#B91C1C',
      light: '#EF4444',
      contrastText: '#ffffff',
    },
    warning: {
      main: '#D97706',
      light: '#F59E0B',
      contrastText: '#ffffff',
    },
    success: {
      main: '#15803D',
      light: '#22C55E',
      contrastText: '#ffffff',
    },
    info: {
      main: BLUE_PALETTE[600],
      light: BLUE_PALETTE[300],
      contrastText: '#ffffff',
    },
    background: {
      default: BLUE_PALETTE[50],
      paper: '#ffffff',
    },
    text: {
      primary: BLUE_PALETTE[950],
      secondary: BLUE_PALETTE[800],
    },
    divider: BLUE_PALETTE[100],
  },
  typography: {
    fontFamily: "'Plus Jakarta Sans', 'Segoe UI', sans-serif",
    h4: {
      fontWeight: 700,
      fontSize: '1.5rem',
      color: BLUE_PALETTE[950],
    },
    h5: {
      fontWeight: 700,
      fontSize: '1.25rem',
      color: BLUE_PALETTE[950],
    },
    h6: {
      fontWeight: 600,
      fontSize: '1rem',
      color: BLUE_PALETTE[950],
    },
    button: {
      textTransform: 'none',
      fontWeight: 600,
    },
  },
  shape: {
    borderRadius: 10,
  },
  components: {
    MuiButton: {
      styleOverrides: {
        root: {
          borderRadius: '6px',
          textTransform: 'none',
          fontWeight: 600,
          boxShadow: 'none',
          padding: '8px 18px',
          transition: 'all 0.25s cubic-bezier(0.4, 0, 0.2, 1)',
          '&:hover:not(:disabled)': {
            transform: 'translate(2px, -3px)',
            padding: '9px 22px',
            backgroundColor: BLUE_PALETTE[600],
            color: '#ffffff',
            borderColor: BLUE_PALETTE[600],
            boxShadow: '0 8px 18px rgba(0, 102, 255, 0.28)',
          },
          '&.MuiButton-colorError:hover:not(:disabled)': {
            backgroundColor: '#B91C1C',
            color: '#ffffff',
            borderColor: '#B91C1C',
            boxShadow: '0 8px 18px rgba(220, 38, 38, 0.28)',
          },
        },
      },
    },
    MuiIconButton: {
      styleOverrides: {
        root: {
          transition: 'all 0.22s cubic-bezier(0.4, 0, 0.2, 1)',
          '&:hover:not(:disabled)': {
            transform: 'translate(1px, -2px)',
          },
        },
      },
    },
    MuiPaper: {
      styleOverrides: {
        root: {
          backgroundImage: 'none',
          border: `1px solid ${BLUE_PALETTE[100]}`,
          boxShadow: '0 2px 8px rgba(0, 20, 51, 0.06)',
        },
      },
    },
    MuiCard: {
      styleOverrides: {
        root: {
          border: `1px solid ${BLUE_PALETTE[100]}`,
          boxShadow: '0 2px 8px rgba(0, 20, 51, 0.06)',
        },
      },
    },
    MuiAppBar: {
      styleOverrides: {
        root: {
          borderLeft: 'none',
          borderRight: 'none',
          borderTop: 'none',
        },
      },
    },
  },
});

export default theme;
