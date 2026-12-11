import { Box, Drawer, Toolbar } from '@mui/material';
import { useEffect, useState } from 'react';
import { Outlet, useNavigate } from 'react-router-dom';
import { logout } from '../redux/authSlice';
import { useAppDispatch, useAppSelector } from '../redux/hooks';
import { fetchLeaveRequestsRequest } from '../redux/leaveRequestSlice';
import { BLUE_PALETTE } from '../theme';
import Navbar from './Navbar';
import Sidebar from './Sidebar';

const DRAWER_WIDTH = 250;

const AdminLayout = () => {
  const [sidebarOpen, setSidebarOpen] = useState(false);
  const navigate = useNavigate();
  const dispatch = useAppDispatch();
  const user = useAppSelector((state) => state.auth.user);
  const leaveRequestsCount = useAppSelector(
    (state) => state.leaveRequests.items.length,
  );

  useEffect(() => {
    if (leaveRequestsCount === 0) {
      dispatch(fetchLeaveRequestsRequest());
    }
  }, [dispatch, leaveRequestsCount]);

  const handleLogout = () => {
    dispatch(logout());
    navigate('/login');
  };

  const handleToggleSidebar = () => {
    setSidebarOpen((prev) => !prev);
  };

  const handleCloseSidebar = () => {
    setSidebarOpen(false);
  };

  return (
    <Box
      sx={{
        display: 'flex',
        minHeight: '100vh',
        bgcolor: 'background.default',
      }}
    >
      <Drawer
        variant="temporary"
        open={sidebarOpen}
        onClose={handleCloseSidebar}
        sx={{
          '& .MuiDrawer-paper': {
            width: DRAWER_WIDTH,
            boxSizing: 'border-box',
            borderRight: `1px solid ${BLUE_PALETTE[800]}`,
            bgcolor: BLUE_PALETTE[950],
          },
        }}
      >
        <Toolbar />
        <Sidebar onClose={handleCloseSidebar} />
      </Drawer>

      <Box
        sx={{
          flexGrow: 1,
          minWidth: 0,
          display: 'flex',
          flexDirection: 'column',
        }}
      >
        <Navbar
          sidebarOpen={sidebarOpen}
          onMenuClick={handleToggleSidebar}
          onCloseSidebar={handleCloseSidebar}
          onLogout={handleLogout}
          user={user}
        />

        <Toolbar />

        <Box
          component="main"
          sx={{
            flexGrow: 1,
            p: { xs: 2, md: 3 },
            width: '100%',
            maxWidth: '1440px',
            mx: 'auto',
          }}
        >
          <Outlet />
        </Box>
      </Box>
    </Box>
  );
};

export default AdminLayout;
