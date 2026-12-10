import { Box, Card, CardContent, Typography } from '@mui/material';
import { Home, SearchOff } from '@mui/icons-material';
import { useNavigate } from 'react-router-dom';

import Button from '../components/common/Button';

function NotFound() {
  const navigate = useNavigate();

  return (
    <Box
      sx={{
        minHeight: '100vh',
        display: 'flex',
        justifyContent: 'center',
        alignItems: 'center',
        bgcolor: '#f8fafc',
        p: 2,
      }}
    >
      <Card
        sx={{
          width: '100%',
          maxWidth: 420,
          borderRadius: 3,
          textAlign: 'center',
        }}
      >
        <CardContent sx={{ p: 4 }}>
          <Box
            sx={{
              width: 56,
              height: 56,
              borderRadius: '50%',
              bgcolor: '#f0fdfa',
              color: '#0f766e',
              display: 'flex',
              alignItems: 'center',
              justifyContent: 'center',
              mx: 'auto',
              mb: 2,
            }}
          >
            <SearchOff fontSize="medium" />
          </Box>

          <Typography
            variant="h4"
            fontWeight={700}
            color="#0f172a"
            sx={{ fontSize: '2rem', mb: 0.5 }}
          >
            404
          </Typography>

          <Typography variant="h6" fontWeight={600} sx={{ mb: 1 }}>
            Page Not Found
          </Typography>

          <Typography variant="body2" color="text.secondary" sx={{ mb: 3 }}>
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
              color="secondary"
              onClick={() => navigate(-1)}
            >
              Go Back
            </Button>

            <Button
              variant="contained"
              startIcon={<Home fontSize="small" />}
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
