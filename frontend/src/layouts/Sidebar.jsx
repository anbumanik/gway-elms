import {
  Box,
  List,
  ListItem,
  ListItemButton,
  ListItemIcon,
  ListItemText,
  Toolbar,
  Typography,
  Divider,
  IconButton,
} from '@mui/material';

import {
  Dashboard,
  People,
  Business,
  EventAvailable,
  EventNote,
  History,
  Person,
  Close,
} from '@mui/icons-material';

import { NavLink } from 'react-router-dom';
import { useSelector } from 'react-redux';

const MENU_ITEMS = [
  {
    title: 'Dashboard',
    path: '/dashboard',
    icon: <Dashboard fontSize="small" />,
    roles: ['ADMIN', 'MANAGER', 'EMPLOYEE'],
  },
  {
    title: 'Employees',
    path: '/employees',
    icon: <People fontSize="small" />,
    roles: ['ADMIN'],
  },
  {
    title: 'Departments',
    path: '/departments',
    icon: <Business fontSize="small" />,
    roles: ['ADMIN'],
  },
  {
    title: 'Leave Types',
    path: '/leave-types',
    icon: <EventAvailable fontSize="small" />,
    roles: ['ADMIN'],
  },
  {
    title: 'Leave Requests',
    path: '/leave-requests',
    icon: <EventNote fontSize="small" />,
    roles: ['ADMIN', 'MANAGER', 'EMPLOYEE'],
  },
  {
    title: 'Leave History',
    path: '/leave-history',
    icon: <History fontSize="small" />,
    roles: ['ADMIN', 'MANAGER', 'EMPLOYEE'],
  },
  {
    title: 'Profile',
    path: '/profile',
    icon: <Person fontSize="small" />,
    roles: ['ADMIN', 'MANAGER', 'EMPLOYEE'],
  },
];

const Sidebar = ({ onClose }) => {
  const user = useSelector((state) => state.auth.user);
  const userRole = user?.role || 'EMPLOYEE';

  const visibleItems = MENU_ITEMS.filter((item) =>
    item.roles.includes(userRole)
  );

  return (
    <Box sx={{ width: 250, height: '100%', bgcolor: '#6fa895' }}>
      <Toolbar sx={{ justifyContent: 'space-between', px: 2 }}>
        <Typography variant="h6" fontWeight={700} color="primary.main">
          ELMS 
        </Typography>

        <IconButton onClick={onClose} size="small" aria-label="Close menu">
          <Close fontSize="small" />
        </IconButton>
      </Toolbar>

      <Divider sx={{ borderColor: '#14213d' }} />

      <List sx={{ px: 1.5, py: 1.5 }}>
        {visibleItems.map((item) => (
          <ListItem key={item.path} disablePadding sx={{ mb: 0.5 }}>
            <ListItemButton
              component={NavLink}
              to={item.path}
              end={item.path === '/dashboard'}
              onClick={onClose}
              sx={{
                borderRadius: 2,
                py: 1,
                color: '#000000',
                border: '1px solid transparent',
                '&:hover': {
                  bgcolor: '#f8fafc',
                },
                '&.active': {
                  backgroundColor: '#f0fdfa',
                  color: '#0f766e',
                  borderColor: '#ccfbf1',
                  fontWeight: 600,
                },
                '&.active .MuiListItemIcon-root': {
                  color: '#0f766e',
                },
              }}
            >
              <ListItemIcon sx={{ minWidth: 36, color: 'inherit' }}>
                {item.icon}
              </ListItemIcon>

              <ListItemText
                primary={item.title}
                slotProps={{
                  primary: {
                    fontSize: '0.875rem',
                    fontWeight: 'inherit',
                  },
                }}
              />
            </ListItemButton>
          </ListItem>
        ))}
      </List>
    </Box>
  );
};

export default Sidebar;
