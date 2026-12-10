import {
  AppBar,
  Toolbar,
  Typography,
  IconButton,
  Avatar,
  Box,
  Button,
  Chip,
} from '@mui/material';

import {
  Menu as MenuIcon,
  Logout as LogoutIcon,
} from '@mui/icons-material';

const Navbar = ({ onMenuClick, onLogout, user }) => {
  const displayName = user?.name || 'Admin';
  const avatarLetter = displayName.charAt(0).toUpperCase();

  return (
    <AppBar
      position="fixed"
      elevation={0}
      color="inherit"
      sx={{
        width: '100%',
        bgcolor: '#a1c4a3',
        color: '#0f172a',
        borderBottom: '1px solid #e2e8f0',
        zIndex: (theme) => theme.zIndex.drawer + 1,
      }}
    >
      <Toolbar sx={{ justifyContent: 'space-between', px: { xs: 2, md: 3 } }}>
        <Box sx={{ display: 'flex', alignItems: 'center', gap: 1.5 }}>
          <IconButton
            onClick={onMenuClick}
            aria-label="Toggle menu"
            sx={{
              color: '#0f172a',
              border: '1px solid #e2e8f0',
              borderRadius: 2,
              p: 0.8,
              '&:hover': {
                bgcolor: '#ffffff',
              },
            }}
          >
            <MenuIcon fontSize="small" />
          </IconButton>

          <Typography variant="h6" fontWeight={700} color="#0f172a">
            Employee Leave Management
          </Typography>
        </Box>

        <Box sx={{ display: 'flex', alignItems: 'center', gap: 2 }}>
          <Box sx={{ display: 'flex', alignItems: 'center', gap: 1.2 }}>
            <Avatar
              sx={{
                bgcolor: '#0f766e',
                width: 34,
                height: 34,
                fontSize: '0.875rem',
                fontWeight: 700,
              }}
            >
              {avatarLetter}
            </Avatar>

            <Typography
              variant="body2"
              fontWeight={600}
              color="#334155"
              sx={{ display: { xs: 'none', sm: 'block' } }}
            >
              {displayName}
            </Typography>

            <Chip
              label={user?.role || 'EMPLOYEE'}
              size="small"
              color="primary"
              variant="outlined"
              sx={{
                fontSize: '0.7rem',
                fontWeight: 700,
                height: 22,
                display: { xs: 'none', sm: 'inline-flex' },
              }}
            />
          </Box>

          <Button
            variant="outlined"
            size="small"
            onClick={onLogout}
            startIcon={<LogoutIcon fontSize="small" />}
            sx={{
              color: '#475569',
              borderColor: '#cbd5e1',
              borderRadius: 2,
              px: 1.5,
              py: 0.6,
              '&:hover': {
                borderColor: '#dc2626',
                color: '#dc2626',
                bgcolor: '#fef2f2',
              },
            }}
          >
            Logout
          </Button>
        </Box>
      </Toolbar>
    </AppBar>
  );
};

export default Navbar;
