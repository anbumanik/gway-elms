import { Box, Typography } from '@mui/material';
import lottie from 'lottie-web';
import { useEffect, useRef, useState } from 'react';
import loaderAnimation from './assets/loader.json';
import Toast from './components/common/Toast';
import AppRoutes from './routes/AppRoutes';
import { BLUE_PALETTE } from './theme';

function App() {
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
    <>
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
            bgcolor: 'rgba(229, 240, 255, 0.92)',
            backdropFilter: 'blur(6px)',
          }}
        >
          <Box
            sx={{
              px: 5,
              py: 4,
              borderRadius: '12px',
              bgcolor: '#ffffff',
              border: `1.5px solid ${BLUE_PALETTE[200]}`,
              boxShadow: '0 20px 45px rgba(0, 20, 51, 0.18)',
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
              sx={{ fontWeight: 700, color: BLUE_PALETTE[900] }}
            >
              Loading ELMS Workspace...
            </Typography>
          </Box>
        </Box>
      )}
      <AppRoutes />
      <Toast />
    </>
  );
}

export default App;
