import { Box, CircularProgress, Typography } from '@mui/material';

const Loader = ({
  message = 'Loading...',
  size = 40,
  minHeight = '60vh',
}) => {
  return (
    <Box
      sx={{
        display: 'flex',
        flexDirection: 'column',
        alignItems: 'center',
        justifyContent: 'center',
        gap: 2,
        p: 3,
        minHeight,
        width: '100%',
        boxSizing: 'border-box',
      }}
    >
      <CircularProgress
        size={size}
        thickness={4}
        sx={{
          color: '#0f766e',
          animationDuration: '800ms',
        }}
      />

      {message && (
        <Typography
          variant="body2"
          sx={{
            fontWeight: 600,
            fontSize: '0.875rem',
            color: '#334155',
            letterSpacing: '0.01em',
          }}
        >
          {message}
        </Typography>
      )}
    </Box>
  );
};

export default Loader;
