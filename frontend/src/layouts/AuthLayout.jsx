
import { Box } from '@mui/material';

const AuthLayout = ({ children }) => {
  return (
    <Box
      sx={{
        minHeight: '100vh',
        display: 'flex',
        justifyContent: 'center',
        alignItems: 'center',
        bgcolor: '#d9e4f0',
        p: 2
      }}
    >
      {children}
    </Box>
  );
};

export default AuthLayout;
