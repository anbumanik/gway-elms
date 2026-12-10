import { Box } from '@mui/material';
import { ReactNode } from 'react';
import { BLUE_PALETTE } from '../theme';

interface AuthLayoutProps {
  children: ReactNode;
}

const AuthLayout = ({ children }: AuthLayoutProps) => {
  return (
    <Box
      sx={{
        minHeight: '100vh',
        display: 'flex',
        justifyContent: 'center',
        alignItems: 'center',
        background: `linear-gradient(135deg, ${BLUE_PALETTE[50]} 0%, ${BLUE_PALETTE[100]} 55%, ${BLUE_PALETTE[200]} 100%)`,
        p: 2,
      }}
    >
      {children}
    </Box>
  );
};

export default AuthLayout;
