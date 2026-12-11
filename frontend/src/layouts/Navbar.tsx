import {
  BadgeRounded,
  CheckCircleRounded,
  CloseRounded,
  DarkModeOutlined,
  HighlightOffRounded,
  HourglassEmptyRounded,
  LightModeOutlined,
  LogoutRounded,
  MenuRounded,
  NotificationsNoneRounded,
  NotificationsPausedRounded,
  PersonRounded,
} from '@mui/icons-material';
import {
  AppBar,
  Avatar,
  Badge,
  Box,
  Button,
  Chip,
  Divider,
  Drawer,
  IconButton,
  Menu,
  Stack,
  Toolbar,
  Tooltip,
  Typography,
} from '@mui/material';
import { MouseEvent, useMemo, useState } from 'react';
import { useThemeMode } from '../context/themeMode';
import { useAppSelector } from '../redux/hooks';
import { BLUE_PALETTE } from '../theme';
import type { LeaveRequest, User } from '../types';

interface NavbarProps {
  sidebarOpen: boolean;
  onMenuClick: () => void;
  onCloseSidebar: () => void;
  onLogout: () => void;
  user: User | null;
}

interface NotificationItem {
  id: string;
  title: string;
  message: string;
  dateRange: string;
  status: LeaveRequest['status'];
}

const Navbar = ({
  sidebarOpen,
  onMenuClick,
  onCloseSidebar,
  onLogout,
  user,
}: NavbarProps) => {
  const { mode, toggleMode } = useThemeMode();
  const isDark = mode === 'dark';

  const [anchorEl, setAnchorEl] = useState<HTMLElement | null>(null);
  const [notificationOpen, setNotificationOpen] = useState(false);

  const leaveRequests = useAppSelector((state) => state.leaveRequests.items);

  const menuOpen = Boolean(anchorEl);
  const displayName = user?.name || 'Admin';
  const userRole = user?.role || 'EMPLOYEE';
  const avatarLetter = displayName.charAt(0).toUpperCase();

  const notifications = useMemo<NotificationItem[]>(() => {
    const currentUserId = user?.id || user?._id || user?.userId;

    if (userRole === 'EMPLOYEE') {
      return leaveRequests
        .filter((req) => {
          const isMine =
            (req.userId &&
              currentUserId &&
              String(req.userId) === String(currentUserId)) ||
            (req.employeeName &&
              user?.name &&
              req.employeeName.trim().toLowerCase() ===
                user.name.trim().toLowerCase());
          return isMine && (req.status === 'Approved' || req.status === 'Rejected');
        })
        .slice(0, 10)
        .map((req) => ({
          id: String(req.id || req._id || `${req.leaveType}-${req.fromDate}`),
          title:
            req.status === 'Approved' ? 'Leave Approved' : 'Leave Rejected',
          message:
            req.status === 'Approved'
              ? `Your ${req.leaveType} leave (${req.days || 1} day${(req.days || 1) > 1 ? 's' : ''}) was accepted.`
              : `Your ${req.leaveType} leave (${req.days || 1} day${(req.days || 1) > 1 ? 's' : ''}) was rejected.`,
          dateRange: `${req.fromDate} → ${req.toDate}`,
          status: req.status,
        }));
    }

    return leaveRequests.slice(0, 10).map((req) => ({
      id: String(req.id || req._id || `${req.employeeName}-${req.fromDate}`),
      title:
        req.status === 'Pending'
          ? 'New Leave Request'
          : req.status === 'Approved'
            ? 'Request Approved'
            : req.status === 'Rejected'
              ? 'Request Rejected'
              : 'Request Cancelled',
      message: `${req.employeeName} • ${req.leaveType} (${req.days || 1} day${(req.days || 1) > 1 ? 's' : ''})`,
      dateRange: `${req.fromDate} → ${req.toDate}`,
      status: req.status,
    }));
  }, [leaveRequests, user, userRole]);

  const handleOpenMenu = (event: MouseEvent<HTMLElement>) => {
    setAnchorEl(event.currentTarget);
  };

  const handleCloseMenu = () => {
    setAnchorEl(null);
  };

  const handleLogoutClick = () => {
    handleCloseMenu();
    onLogout();
  };

  const handleOpenNotifications = () => {
    if (sidebarOpen) {
      onCloseSidebar();
    }
    setNotificationOpen(true);
  };

  return (
    <>
      <AppBar
        position="fixed"
        elevation={0}
        color="inherit"
        sx={{
          width: '100%',
          background: isDark
            ? `linear-gradient(90deg, ${BLUE_PALETTE[900]} 0%, ${BLUE_PALETTE[800]} 100%)`
            : `linear-gradient(90deg, ${BLUE_PALETTE[800]} 0%, ${BLUE_PALETTE[700]} 55%, ${BLUE_PALETTE[600]} 100%)`,
          color: '#ffffff',
          borderBottom: `1px solid ${isDark ? BLUE_PALETTE[400] : BLUE_PALETTE[400]}`,
          boxShadow: isDark
            ? '0 6px 20px rgba(0, 0, 0, 0.45)'
            : '0 6px 20px rgba(0, 41, 102, 0.22)',
          zIndex: (theme) => theme.zIndex.drawer + 2,
          transition: 'background 0.25s ease, border-color 0.25s ease',
        }}
      >
        <Toolbar sx={{ justifyContent: 'space-between', px: { xs: 2, md: 3 } }}>
          <Box sx={{ display: 'flex', alignItems: 'center', gap: 1.5 }}>
            <IconButton
              onClick={onMenuClick}
              aria-label={sidebarOpen ? 'Close menu' : 'Open menu'}
              sx={{
                color: '#ffffff',
                bgcolor: sidebarOpen
                  ? BLUE_PALETTE[500]
                  : 'rgba(255, 255, 255, 0.14)',
                border: `1px solid ${
                  sidebarOpen
                    ? BLUE_PALETTE[200]
                    : 'rgba(204, 224, 255, 0.35)'
                }`,
                borderRadius: '6px',
                p: 0.85,
                transition: 'all 0.25s cubic-bezier(0.4, 0, 0.2, 1)',
                '&:hover': {
                  bgcolor: BLUE_PALETTE[500],
                  borderColor: BLUE_PALETTE[200],
                  color: '#ffffff',
                  transform: 'translate(2px, -2px)',
                  boxShadow: '0 6px 14px rgba(0, 102, 255, 0.35)',
                },
              }}
            >
              {sidebarOpen ? (
                <CloseRounded fontSize="small" />
              ) : (
                <MenuRounded fontSize="small" />
              )}
            </IconButton>

            <Typography
              variant="h6"
              sx={{
                fontWeight: 700,
                color: '#ffffff',
                letterSpacing: '0.01em',
              }}
            >
              Employee Leave Management
            </Typography>
          </Box>

          <Box sx={{ display: 'flex', alignItems: 'center', gap: 1 }}>
            <IconButton
              onClick={handleOpenNotifications}
              aria-label="Notifications"
              sx={{
                color: '#ffffff',
                bgcolor: 'rgba(255, 255, 255, 0.14)',
                border: '1px solid rgba(204, 224, 255, 0.35)',
                borderRadius: '6px',
                p: 0.85,
                transition: 'all 0.25s cubic-bezier(0.4, 0, 0.2, 1)',
                '&:hover': {
                  bgcolor: BLUE_PALETTE[500],
                  borderColor: BLUE_PALETTE[200],
                  color: '#ffffff',
                  transform: 'translate(2px, -2px)',
                  boxShadow: '0 6px 14px rgba(0, 102, 255, 0.35)',
                },
              }}
            >
              <Badge
                badgeContent={notifications.length}
                color="error"
                max={9}
                sx={{
                  '& .MuiBadge-badge': {
                    fontSize: '0.65rem',
                    fontWeight: 700,
                    minWidth: 17,
                    height: 17,
                  },
                }}
              >
                <NotificationsNoneRounded fontSize="small" />
              </Badge>
            </IconButton>

            <Tooltip
              title={isDark ? 'Switch to Light Mode' : 'Switch to Dark Mode'}
            >
              <IconButton
                onClick={toggleMode}
                aria-label={
                  isDark ? 'Switch to light mode' : 'Switch to dark mode'
                }
                sx={{
                  color: isDark ? '#FDE047' : '#ffffff',
                  bgcolor: 'rgba(255, 255, 255, 0.14)',
                  border: '1px solid rgba(204, 224, 255, 0.35)',
                  borderRadius: '6px',
                  p: 0.85,
                  transition: 'all 0.25s cubic-bezier(0.4, 0, 0.2, 1)',
                  '&:hover': {
                    bgcolor: BLUE_PALETTE[500],
                    borderColor: BLUE_PALETTE[200],
                    color: isDark ? '#FEF08A' : '#ffffff',
                    transform: 'translate(2px, -2px)',
                    boxShadow: '0 6px 14px rgba(0, 102, 255, 0.35)',
                  },
                }}
              >
                {isDark ? (
                  <LightModeOutlined fontSize="small" />
                ) : (
                  <DarkModeOutlined fontSize="small" />
                )}
              </IconButton>
            </Tooltip>

            <IconButton
              onClick={handleOpenMenu}
              aria-label="Account menu"
              aria-controls={menuOpen ? 'navbar-user-menu' : undefined}
              aria-haspopup="true"
              aria-expanded={menuOpen ? 'true' : undefined}
              sx={{ p: 0.4, ml: 0.4 }}
            >
              <Avatar
                sx={{
                  bgcolor: BLUE_PALETTE[500],
                  color: '#ffffff',
                  border: `2px solid ${BLUE_PALETTE[300]}`,
                  width: 38,
                  height: 38,
                  fontSize: '0.95rem',
                  fontWeight: 700,
                  boxShadow: '0 4px 12px rgba(0, 102, 255, 0.3)',
                }}
              >
                {avatarLetter}
              </Avatar>
            </IconButton>

            <Menu
              id="navbar-user-menu"
              anchorEl={anchorEl}
              open={menuOpen}
              onClose={handleCloseMenu}
              anchorOrigin={{ vertical: 'bottom', horizontal: 'right' }}
              transformOrigin={{ vertical: 'top', horizontal: 'right' }}
              slotProps={{
                paper: {
                  sx: {
                    mt: 1.2,
                    minWidth: 210,
                    borderRadius: '8px',
                    bgcolor: 'background.paper',
                    border: `1px solid ${isDark ? BLUE_PALETTE[700] : BLUE_PALETTE[200]}`,
                    boxShadow: '0 12px 28px rgba(0, 20, 51, 0.24)',
                    p: 1.5,
                  },
                },
              }}
            >
              <Stack spacing={1.2}>
                <Box sx={{ display: 'flex', alignItems: 'center', gap: 1 }}>
                  <PersonRounded
                    fontSize="small"
                    sx={{ color: isDark ? BLUE_PALETTE[300] : BLUE_PALETTE[600] }}
                  />
                  <Typography
                    variant="body2"
                    sx={{ fontWeight: 700, color: 'text.primary' }}
                  >
                    {displayName}
                  </Typography>
                </Box>

                <Box sx={{ display: 'flex', alignItems: 'center', gap: 1 }}>
                  <BadgeRounded
                    fontSize="small"
                    sx={{ color: isDark ? BLUE_PALETTE[300] : BLUE_PALETTE[500] }}
                  />
                  <Chip
                    label={userRole}
                    size="small"
                    sx={{
                      fontSize: '0.72rem',
                      fontWeight: 700,
                      height: 22,
                      borderRadius: '6px',
                      bgcolor: isDark ? BLUE_PALETTE[800] : BLUE_PALETTE[50],
                      color: isDark ? BLUE_PALETTE[100] : BLUE_PALETTE[600],
                      border: `1px solid ${isDark ? BLUE_PALETTE[600] : BLUE_PALETTE[300]}`,
                    }}
                  />
                </Box>

                <Divider sx={{ borderColor: BLUE_PALETTE[100] }} />

                <Button
                  fullWidth
                  variant="contained"
                  color="error"
                  size="small"
                  onClick={handleLogoutClick}
                  startIcon={<LogoutRounded fontSize="small" />}
                  sx={{
                    borderRadius: '6px',
                    bgcolor: '#DC2626',
                    color: '#ffffff',
                    justifyContent: 'center',
                  }}
                >
                  Logout
                </Button>
              </Stack>
            </Menu>
          </Box>
        </Toolbar>
      </AppBar>

      <Drawer
        anchor="right"
        open={notificationOpen}
        onClose={() => setNotificationOpen(false)}
        sx={{
          zIndex: (theme) => theme.zIndex.drawer + 3,
          '& .MuiDrawer-paper': {
            width: { xs: 300, sm: 340 },
            bgcolor: 'background.paper',
            borderLeft: `1px solid ${isDark ? BLUE_PALETTE[700] : BLUE_PALETTE[200]}`,
          },
        }}
      >
        <Box
          sx={{
            display: 'flex',
            alignItems: 'center',
            justifyContent: 'space-between',
            px: 2.2,
            py: 1.75,
            bgcolor: BLUE_PALETTE[900],
            color: '#ffffff',
          }}
        >
          <Box sx={{ display: 'flex', alignItems: 'center', gap: 1 }}>
            <NotificationsNoneRounded
              fontSize="small"
              sx={{ color: BLUE_PALETTE[300] }}
            />
            <Typography variant="subtitle1" sx={{ fontWeight: 700 }}>
              Notifications
            </Typography>
            <Chip
              label={notifications.length}
              size="small"
              sx={{
                height: 20,
                fontSize: '0.7rem',
                fontWeight: 700,
                bgcolor: BLUE_PALETTE[500],
                color: '#ffffff',
              }}
            />
          </Box>

          <IconButton
            size="small"
            onClick={() => setNotificationOpen(false)}
            aria-label="Close notifications"
            sx={{
              color: BLUE_PALETTE[100],
              borderRadius: '6px',
              '&:hover': { bgcolor: BLUE_PALETTE[700], color: '#ffffff' },
            }}
          >
            <CloseRounded fontSize="small" />
          </IconButton>
        </Box>

        <Box
          sx={{
            p: 2,
            overflowY: 'auto',
            flex: 1,
            bgcolor: isDark ? BLUE_PALETTE[950] : BLUE_PALETTE[50],
          }}
        >
          {notifications.length === 0 ? (
            <Box
              sx={{
                textAlign: 'center',
                py: 6,
                px: 2,
                bgcolor: 'background.paper',
                borderRadius: '8px',
                border: `1px solid ${isDark ? BLUE_PALETTE[800] : BLUE_PALETTE[100]}`,
              }}
            >
              <NotificationsPausedRounded
                sx={{ fontSize: 38, color: BLUE_PALETTE[300], mb: 1 }}
              />
              <Typography
                variant="body2"
                sx={{ fontWeight: 600, color: 'text.primary' }}
              >
                No notifications yet
              </Typography>
            </Box>
          ) : (
            <Stack spacing={1.25}>
              {notifications.map((item) => {
                const isApproved = item.status === 'Approved';
                const isRejected = item.status === 'Rejected';

                return (
                  <Box
                    key={item.id}
                    sx={{
                      p: 1.5,
                      borderRadius: '8px',
                      bgcolor: 'background.paper',
                      border: `1px solid ${isDark ? BLUE_PALETTE[800] : BLUE_PALETTE[200]}`,
                      borderLeft: `4px solid ${
                        isApproved
                          ? '#15803D'
                          : isRejected
                            ? '#DC2626'
                            : BLUE_PALETTE[500]
                      }`,
                      boxShadow: isDark
                        ? '0 2px 8px rgba(0, 0, 0, 0.3)'
                        : '0 2px 8px rgba(0, 20, 51, 0.05)',
                    }}
                  >
                    <Box
                      sx={{
                        display: 'flex',
                        alignItems: 'flex-start',
                        gap: 1.1,
                      }}
                    >
                      {isApproved ? (
                        <CheckCircleRounded
                          fontSize="small"
                          sx={{ color: '#22C55E', mt: 0.2 }}
                        />
                      ) : isRejected ? (
                        <HighlightOffRounded
                          fontSize="small"
                          sx={{ color: '#EF4444', mt: 0.2 }}
                        />
                      ) : (
                        <HourglassEmptyRounded
                          fontSize="small"
                          sx={{ color: BLUE_PALETTE[400], mt: 0.2 }}
                        />
                      )}

                      <Box sx={{ minWidth: 0, flex: 1 }}>
                        <Typography
                          variant="body2"
                          sx={{
                            fontWeight: 700,
                            color: 'text.primary',
                            mb: 0.2,
                          }}
                        >
                          {item.title}
                        </Typography>
                        <Typography
                          variant="body2"
                          sx={{
                            fontSize: '0.8rem',
                            color: 'text.secondary',
                            lineHeight: 1.4,
                          }}
                        >
                          {item.message}
                        </Typography>
                        <Typography
                          variant="caption"
                          sx={{
                            display: 'block',
                            mt: 0.6,
                            color: isDark ? BLUE_PALETTE[300] : BLUE_PALETTE[600],
                            fontWeight: 600,
                          }}
                        >
                          {item.dateRange}
                        </Typography>
                      </Box>
                    </Box>
                  </Box>
                );
              })}
            </Stack>
          )}
        </Box>
      </Drawer>
    </>
  );
};

export default Navbar;
