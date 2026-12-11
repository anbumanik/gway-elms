import { Box } from '@mui/material';
import { ReactNode } from 'react';
import { useThemeMode } from '../context/themeMode';
import { BLUE_PALETTE } from '../theme';

interface AuthLayoutProps {
  children: ReactNode;
}

const AuthLayout = ({ children }: AuthLayoutProps) => {
  const { mode } = useThemeMode();
  const isDark = mode === 'dark';

  return (
    <Box
      sx={{
        minHeight: '100vh',
        display: 'flex',
        justifyContent: 'center',
        alignItems: 'center',
        background: isDark
          ? `linear-gradient(135deg, ${BLUE_PALETTE[950]} 0%, ${BLUE_PALETTE[900]} 60%, ${BLUE_PALETTE[800]} 100%)`
          : `linear-gradient(135deg, ${BLUE_PALETTE[50]} 0%, ${BLUE_PALETTE[100]} 55%, ${BLUE_PALETTE[200]} 100%)`,
        p: 2,
      }}
    >
      {children}
    </Box>
  );
};

export default AuthLayout;
