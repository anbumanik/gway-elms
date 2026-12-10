import { Box, CircularProgress, Typography } from '@mui/material';
import { BLUE_PALETTE } from '../../theme';

interface LoaderProps {
  message?: string;
  size?: number;
  minHeight?: string | number;
}

const Loader = ({
  message = 'Loading...',
  size = 34,
  minHeight = '50vh',
}: LoaderProps) => {
  return (
    <Box
      sx={{
        minHeight,
        width: '100%',
        display: 'flex',
        flexDirection: 'column',
        alignItems: 'center',
        justifyContent: 'center',
        gap: 1.25,
      }}
    >
      <CircularProgress
        size={size}
        thickness={4}
        sx={{
          color: BLUE_PALETTE[500],
          animationDuration: '750ms',
        }}
      />
      {message && (
        <Typography
          variant="body2"
          sx={{
            fontWeight: 600,
            color: BLUE_PALETTE[800],
          }}
        >
          {message}
        </Typography>
      )}
    </Box>
  );
};

export default Loader;
