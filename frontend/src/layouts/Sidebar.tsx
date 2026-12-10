import {
  ApartmentRounded,
  DashboardRounded,
  EventAvailableRounded,
  EventNoteRounded,
  HistoryRounded,
  ManageAccountsRounded,
  PeopleAltRounded,
} from '@mui/icons-material';
import {
  Box,
  Divider,
  List,
  ListItem,
  ListItemButton,
  ListItemIcon,
  ListItemText,
  Typography,
} from '@mui/material';
import { ReactElement } from 'react';
import { NavLink } from 'react-router-dom';
import { useAppSelector } from '../redux/hooks';
import { BLUE_PALETTE } from '../theme';
import type { UserRole } from '../types';

interface MenuItemConfig {
  title: string;
  path: string;
  icon: ReactElement;
  roles: UserRole[];
}

const MENU_ITEMS: MenuItemConfig[] = [
  {
    title: 'Dashboard',
    path: '/dashboard',
    icon: <DashboardRounded fontSize="small" />,
    roles: ['ADMIN', 'MANAGER', 'EMPLOYEE'],
  },
  {
    title: 'Employees',
    path: '/employees',
    icon: <PeopleAltRounded fontSize="small" />,
    roles: ['ADMIN'],
  },
  {
    title: 'Departments',
    path: '/departments',
    icon: <ApartmentRounded fontSize="small" />,
    roles: ['ADMIN'],
  },
  {
    title: 'Leave Types',
    path: '/leave-types',
    icon: <EventAvailableRounded fontSize="small" />,
    roles: ['ADMIN'],
  },
  {
    title: 'Leave Requests',
    path: '/leave-requests',
    icon: <EventNoteRounded fontSize="small" />,
    roles: ['ADMIN', 'MANAGER', 'EMPLOYEE'],
  },
  {
    title: 'Leave History',
    path: '/leave-history',
    icon: <HistoryRounded fontSize="small" />,
    roles: ['ADMIN', 'MANAGER', 'EMPLOYEE'],
  },
  {
    title: 'Profile',
    path: '/profile',
    icon: <ManageAccountsRounded fontSize="small" />,
    roles: ['ADMIN', 'MANAGER', 'EMPLOYEE'],
  },
];

interface SidebarProps {
  onClose: () => void;
}

const Sidebar = ({ onClose }: SidebarProps) => {
  const user = useAppSelector((state) => state.auth.user);
  const userRole: UserRole = user?.role || 'EMPLOYEE';

  const visibleItems = MENU_ITEMS.filter((item) =>
    item.roles.includes(userRole),
  );

  return (
    <Box sx={{ width: 250, height: '100%', bgcolor: BLUE_PALETTE[950] }}>
      <Box
        sx={{
          display: 'flex',
          alignItems: 'center',
          gap: 1.2,
          px: 2.2,
          py: 1.75,
        }}
      >
        <Box
          sx={{
            width: 30,
            height: 30,
            borderRadius: '6px',
            bgcolor: BLUE_PALETTE[500],
            display: 'flex',
            alignItems: 'center',
            justifyContent: 'center',
            color: '#ffffff',
          }}
        >
          <EventNoteRounded fontSize="small" />
        </Box>
        <Typography variant="h6" sx={{ fontWeight: 700, color: '#ffffff' }}>
          ELMS
        </Typography>
      </Box>

      <Divider sx={{ borderColor: BLUE_PALETTE[800] }} />

      <List sx={{ px: 1.5, py: 1.5 }}>
        {visibleItems.map((item) => (
          <ListItem key={item.path} disablePadding sx={{ mb: 0.6 }}>
            <ListItemButton
              component={NavLink}
              to={item.path}
              end={item.path === '/dashboard'}
              onClick={onClose}
              sx={{
                borderRadius: 2,
                py: 1,
                color: BLUE_PALETTE[100],
                border: '1px solid transparent',
                transition: 'all 0.2s cubic-bezier(0.4, 0, 0.2, 1)',
                '&:hover': {
                  bgcolor: BLUE_PALETTE[800],
                  color: '#ffffff',
                  transform: 'translate(2px, -1px)',
                },
                '&.active': {
                  backgroundColor: BLUE_PALETTE[500],
                  color: '#ffffff',
                  borderColor: BLUE_PALETTE[300],
                  fontWeight: 600,
                  boxShadow: '0 6px 14px rgba(0, 102, 255, 0.35)',
                },
                '&.active .MuiListItemIcon-root': {
                  color: '#ffffff',
                },
              }}
            >
              <ListItemIcon sx={{ minWidth: 36, color: BLUE_PALETTE[300] }}>
                {item.icon}
              </ListItemIcon>

              <ListItemText
                primary={item.title}
                slotProps={{
                  primary: {
                    sx: {
                      fontSize: '0.875rem',
                      fontWeight: 'inherit',
                    },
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
