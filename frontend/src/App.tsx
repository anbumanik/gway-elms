import {
  Box,
  CssBaseline,
  GlobalStyles,
  ThemeProvider,
  Typography,
} from '@mui/material';
import lottie from 'lottie-web';
import { useEffect, useMemo, useRef, useState } from 'react';
import loaderAnimation from './assets/loader.json';
import Toast from './components/common/Toast';
import { useThemeMode } from './context/themeMode';
import AppRoutes from './routes/AppRoutes';
import { BLUE_PALETTE, createAppTheme } from './theme';

function App() {
  const { mode } = useThemeMode();
  const isDark = mode === 'dark';
  const theme = useMemo(() => createAppTheme(mode), [mode]);

  const [bootLoading, setBootLoading] = useState(true);
  const lottieContainerRef = useRef<HTMLDivElement | null>(null);

  useEffect(() => {
    const timer = window.setTimeout(() => {
      setBootLoading(false);
    }, 1000);

    return () => window.clearTimeout(timer);
  }, []);

  useEffect(() => {
    if (!bootLoading || !lottieContainerRef.current) return;

    const anim = lottie.loadAnimation({
      container: lottieContainerRef.current,
      renderer: 'svg',
      loop: true,
      autoplay: true,
      animationData: loaderAnimation as unknown as object,
    });

    return () => {
      anim.destroy();
    };
  }, [bootLoading]);

  return (
    <ThemeProvider theme={theme}>
      <CssBaseline />
      <GlobalStyles
        styles={{
          '*': {
            boxSizing: 'border-box',
          },
          body: {
            margin: 0,
            fontFamily: "'Plus Jakarta Sans', 'Segoe UI', sans-serif",
            backgroundColor: isDark ? BLUE_PALETTE[950] : BLUE_PALETTE[50],
            color: isDark ? '#F0F6FF' : BLUE_PALETTE[900],
            WebkitFontSmoothing: 'antialiased',
            transition: 'background-color 0.25s ease, color 0.25s ease',
          },
        }}
      />
      {bootLoading && (
        <Box
          role="status"
          aria-live="polite"
          sx={{
            position: 'fixed',
            inset: 0,
            zIndex: 2000,
            display: 'flex',
            alignItems: 'center',
            justifyContent: 'center',
            bgcolor: isDark
              ? 'rgba(0, 14, 36, 0.92)'
              : 'rgba(229, 240, 255, 0.92)',
            backdropFilter: 'blur(6px)',
          }}
        >
          <Box
            sx={{
              px: 5,
              py: 4,
              borderRadius: '12px',
              bgcolor: isDark ? BLUE_PALETTE[900] : '#ffffff',
              border: `1.5px solid ${isDark ? BLUE_PALETTE[700] : BLUE_PALETTE[200]}`,
              boxShadow: '0 20px 45px rgba(0, 20, 51, 0.28)',
              display: 'flex',
              flexDirection: 'column',
              alignItems: 'center',
              gap: 1.5,
            }}
          >
            <Box
              ref={lottieContainerRef}
              sx={{
                width: 150,
                height: 150,
                display: 'flex',
                alignItems: 'center',
                justifyContent: 'center',
              }}
            />
            <Typography
              variant="body2"
              sx={{
                fontWeight: 700,
                color: isDark ? BLUE_PALETTE[50] : BLUE_PALETTE[900],
              }}
            >
              Loading ELMS Workspace...
            </Typography>
          </Box>
        </Box>
      )}
      <AppRoutes />
      <Toast />
    </ThemeProvider>
  );
}

export default App;
