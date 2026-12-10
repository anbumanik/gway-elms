import {
  ArrowBackRounded,
  ErrorOutlineRounded,
  HomeRounded,
} from '@mui/icons-material';
import { Box, Card, CardContent, Typography } from '@mui/material';
import { useNavigate } from 'react-router-dom';

import Button from '../components/common/Button';
import { BLUE_PALETTE } from '../theme';

function NotFound() {
  const navigate = useNavigate();

  return (
    <Box
      sx={{
        minHeight: '100vh',
        display: 'flex',
        justifyContent: 'center',
        alignItems: 'center',
        bgcolor: BLUE_PALETTE[50],
        p: 2,
      }}
    >
      <Card
        sx={{
          width: '100%',
          maxWidth: 420,
          borderRadius: 3,
          border: `1px solid ${BLUE_PALETTE[200]}`,
          textAlign: 'center',
        }}
      >
        <CardContent sx={{ p: 4 }}>
          <Box
            sx={{
              width: 58,
              height: 58,
              borderRadius: '50%',
              bgcolor: '#FEF2F2',
              color: '#DC2626',
              border: '1px solid #FECACA',
              display: 'flex',
              alignItems: 'center',
              justifyContent: 'center',
              mx: 'auto',
              mb: 2,
            }}
          >
            <ErrorOutlineRounded fontSize="medium" />
          </Box>

          <Typography
            variant="h4"
            sx={{
              fontWeight: 800,
              color: BLUE_PALETTE[950],
              fontSize: '2rem',
              mb: 0.5,
            }}
          >
            404
          </Typography>

          <Typography
            variant="h6"
            sx={{ fontWeight: 700, color: BLUE_PALETTE[900], mb: 1 }}
          >
            Page Not Found
          </Typography>

          <Typography
            variant="body2"
            sx={{ color: BLUE_PALETTE[800], mb: 3 }}
          >
            The page you are looking for does not exist or has been moved.
          </Typography>

          <Box
            sx={{
              display: 'flex',
              justifyContent: 'center',
              gap: 1.5,
            }}
          >
            <Button
              variant="outlined"
              startIcon={<ArrowBackRounded fontSize="small" />}
              onClick={() => navigate(-1)}
            >
              Go Back
            </Button>

            <Button
              variant="contained"
              startIcon={<HomeRounded fontSize="small" />}
              onClick={() => navigate('/dashboard')}
            >
              Dashboard
            </Button>
          </Box>
        </CardContent>
      </Card>
    </Box>
  );
}

export default NotFound;
