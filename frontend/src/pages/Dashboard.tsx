import {
  CheckCircleRounded,
  EventBusyRounded,
  EventNoteRounded,
  HighlightOffRounded,
  PendingActionsRounded,
  PeopleAltRounded,
  SvgIconComponent,
} from '@mui/icons-material';
import {
  Avatar,
  Box,
  Card,
  CardContent,
  Divider,
  Typography,
  useTheme,
} from '@mui/material';
import { useEffect } from 'react';

import DataTable, { Column } from '../components/common/DataTable';
import Loader from '../components/common/Loader';
import StatusBadge from '../components/ui/StatusBadge';
import { fetchDashboardRequest } from '../redux/dashboardSlice';
import { useAppDispatch, useAppSelector } from '../redux/hooks';
import { BLUE_PALETTE } from '../theme';
import type { DashboardStatistics, LeaveRequest } from '../types';

interface StatCardConfig {
  key: keyof DashboardStatistics;
  title: string;
  icon: SvgIconComponent;
  color: string;
  bgColor: string;
}

const STAT_CARDS: StatCardConfig[] = [
  {
    key: 'totalEmployees',
    title: 'Total Employees',
    icon: PeopleAltRounded,
    color: BLUE_PALETTE[600],
    bgColor: BLUE_PALETTE[50],
  },
  {
    key: 'totalLeaveRequests',
    title: 'Total Leave Requests',
    icon: EventNoteRounded,
    color: BLUE_PALETTE[500],
    bgColor: BLUE_PALETTE[100],
  },
  {
    key: 'pendingRequests',
    title: 'Pending',
    icon: PendingActionsRounded,
    color: '#D97706',
    bgColor: '#FFFBEB',
  },
  {
    key: 'approvedLeaves',
    title: 'Approved',
    icon: CheckCircleRounded,
    color: '#15803D',
    bgColor: '#F0FDF4',
  },
  {
    key: 'rejectedLeaves',
    title: 'Rejected',
    icon: HighlightOffRounded,
    color: '#DC2626',
    bgColor: '#FEF2F2',
  },
  {
    key: 'employeesOnLeaveToday',
    title: 'On Leave Today',
    icon: EventBusyRounded,
    color: BLUE_PALETTE[700],
    bgColor: BLUE_PALETTE[100],
  },
];

const leaveRequestColumns: Column<LeaveRequest>[] = [
  { field: 'employeeName', headerName: 'Employee', nowrap: true },
  { field: 'leaveType', headerName: 'Leave Type', nowrap: true },
  { field: 'fromDate', headerName: 'From Date', nowrap: true },
  { field: 'toDate', headerName: 'To Date', nowrap: true },
  { field: 'days', headerName: 'Days', align: 'center', nowrap: true },
  {
    field: 'status',
    headerName: 'Status',
    align: 'center',
    nowrap: true,
    render: (row) => <StatusBadge status={row.status} />,
  },
];

const Dashboard = () => {
  const theme = useTheme();
  const isDark = theme.palette.mode === 'dark';

  const dispatch = useAppDispatch();
  const user = useAppSelector((state) => state.auth.user);
  const { statistics, recentRequests, loading, error } = useAppSelector(
    (state) => state.dashboard,
  );

  const visibleStatCards =
    user?.role === 'EMPLOYEE'
      ? STAT_CARDS.filter((card) => card.key !== 'totalEmployees')
      : STAT_CARDS;

  useEffect(() => {
    dispatch(fetchDashboardRequest());
  }, [dispatch]);

  if (loading) {
    return <Loader message="Loading dashboard..." />;
  }

  if (error) {
    return <Typography color="error">{error}</Typography>;
  }

  return (
    <Box
      sx={{
        bgcolor: 'background.default',
        minHeight: 'calc(100vh - 64px)',
        width: '100%',
        p: 1,
        boxSizing: 'border-box',
      }}
    >
      <Box sx={{ mb: 3 }}>
        <Typography variant="h5" sx={{ fontWeight: 700, color: 'text.primary' }}>
          Dashboard
        </Typography>
        <Typography variant="body2" sx={{ color: 'text.secondary' }}>
          Overview of workforce and leave activity
        </Typography>
      </Box>

      <Box
        sx={{
          display: 'grid',
          gridTemplateColumns: {
            xs: '1fr',
            sm: 'repeat(2, 1fr)',
            md: 'repeat(3, 1fr)',
            xl: `repeat(${visibleStatCards.length}, 1fr)`,
          },
          gap: 2,
          mb: 3,
        }}
      >
        {visibleStatCards.map((card) => {
          const Icon = card.icon;
          const value = statistics?.[card.key] ?? 0;

          return (
            <Card
              key={card.key}
              sx={{
                borderRadius: 3,
                border: `1px solid ${isDark ? BLUE_PALETTE[800] : BLUE_PALETTE[200]}`,
                boxShadow: isDark
                  ? '0 4px 14px rgba(0, 0, 0, 0.35)'
                  : '0 4px 12px rgba(0, 20, 51, 0.06)',
                transition: 'transform 0.2s ease, box-shadow 0.2s ease',
                '&:hover': {
                  transform: 'translateY(-2px)',
                  boxShadow: '0 8px 20px rgba(0, 102, 255, 0.16)',
                },
              }}
            >
              <CardContent sx={{ p: 2 }}>
                <Box
                  sx={{
                    display: 'flex',
                    justifyContent: 'space-between',
                    alignItems: 'center',
                    gap: 1.5,
                  }}
                >
                  <Box>
                    <Typography
                      variant="body2"
                      sx={{
                        fontSize: '0.78rem',
                        fontWeight: 600,
                        color: 'text.secondary',
                        mb: 0.5,
                      }}
                    >
                      {card.title}
                    </Typography>

                    <Typography
                      variant="h5"
                      sx={{
                        fontWeight: 800,
                        color: 'text.primary',
                        fontSize: '1.35rem',
                      }}
                    >
                      {value}
                    </Typography>
                  </Box>

                  <Avatar
                    sx={{
                      width: 44,
                      height: 44,
                      bgcolor: isDark ? `${card.color}28` : card.bgColor,
                      color:
                        isDark && card.color.startsWith('#00')
                          ? BLUE_PALETTE[300]
                          : card.color,
                      border: `1px solid ${card.color}40`,
                    }}
                  >
                    <Icon fontSize="small" />
                  </Avatar>
                </Box>
              </CardContent>
            </Card>
          );
        })}
      </Box>

      <Card
        sx={{
          borderRadius: 3,
          border: `1px solid ${isDark ? BLUE_PALETTE[800] : BLUE_PALETTE[200]}`,
        }}
      >
        <CardContent sx={{ p: { xs: 2, md: 3 } }}>
          <Box sx={{ mb: 1.5 }}>
            <Typography
              variant="h6"
              sx={{ fontWeight: 700, color: 'text.primary' }}
            >
              Recent Leave Requests
            </Typography>
            <Typography
              variant="body2"
              sx={{ fontSize: '0.8rem', color: 'text.secondary' }}
            >
              Latest employee leave applications
            </Typography>
          </Box>

          <Divider
            sx={{
              mb: 2,
              borderColor: isDark ? BLUE_PALETTE[800] : BLUE_PALETTE[200],
            }}
          />

          <DataTable<LeaveRequest>
            columns={leaveRequestColumns}
            rows={recentRequests}
            getRowId={(row) => String(row.id || row._id || '')}
            emptyMessage="No leave requests found"
            loading={loading}
          />
        </CardContent>
      </Card>
    </Box>
  );
};

export default Dashboard;
