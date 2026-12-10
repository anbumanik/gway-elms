import { useEffect } from 'react';
import { useDispatch, useSelector } from 'react-redux';

import {Box,Typography,Card,CardContent,Avatar,Divider,} from '@mui/material';
import {People,EventNote,PendingActions,CheckCircle,Cancel,EventBusy,} from '@mui/icons-material';

import DataTable from '../components/common/DataTable';
import Loader from '../components/common/Loader';
import StatusBadge from '../components/ui/StatusBadge';

import { fetchDashboardRequest } from '../redux/dashboardSlice';

const STAT_CARDS = [
  {
    key: 'totalEmployees',
    title: 'Total Employees',
    icon: People,
    color: '#0f766e',
  },
  {
    key: 'totalLeaveRequests',
    title: 'Total Leave Requests',
    icon: EventNote,
    color: '#0284c7',
  },
  {
    key: 'pendingRequests',
    title: 'Pending',
    icon: PendingActions,
    color: '#d97706',
  },
  {
    key: 'approvedLeaves',
    title: 'Approved',
    icon: CheckCircle,
    color: '#16a34a',
  },
  {
    key: 'rejectedLeaves',
    title: 'Rejected',
    icon: Cancel,
    color: '#dc2626',
  },
  {
    key: 'employeesOnLeaveToday',
    title: 'On Leave Today',
    icon: EventBusy,
    color: '#7c3aed',
  },
];

const leaveRequestColumns = [
  { field: 'employeeName', headerName: 'Employee' },
  { field: 'leaveType', headerName: 'Leave Type' },
  { field: 'fromDate', headerName: 'From Date', nowrap: true },
  { field: 'toDate', headerName: 'To Date', nowrap: true },
  { field: 'days', headerName: 'Days', nowrap: true },
  {
    field: 'status',
    headerName: 'Status',
    nowrap: true,
    render: (row) => <StatusBadge status={row.status} />,
  },
];

const Dashboard = () => {
  const dispatch = useDispatch();
  const { statistics, recentRequests, loading, error } = useSelector(
    (state) => state.dashboard
  );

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
    <Box sx={{bgcolor: '#d9e4f0', minHeight: 'calc(100vh - 64px)',width: '100%',p: 1,boxSizing: 'border-box',}}>

      
      <Box sx={{ mb: 3 }}>
        <Typography variant="h5" fontWeight={700}>
          Dashboard
        </Typography>
      </Box>

      
      <Box
        sx={{
          display: 'grid',
          gridTemplateColumns: {
            xs: '1fr',
            sm: 'repeat(2, 1fr)',
            md: 'repeat(3, 1fr)',
            xl: 'repeat(6, 1fr)',
          },
          gap: 2,
          mb: 3,
        }}
      >
        {STAT_CARDS.map((card) => {
          const Icon = card.icon;
          const value = statistics?.[card.key] ?? 0;

          return (
            <Card
              key={card.key}
              sx={{
                borderRadius: 2.5,
                borderTop: `3px solid ${card.color}`,
              }}
            >
              <CardContent sx={{ p: 2, '&:last-child': { pb: 2 } }}>
                <Box
                  sx={{
                    display: 'flex',
                    flexDirection: 'row',
                    justifyContent: 'space-between',
                    alignItems: 'center',
                    gap: 1.5,
                  }}
                >
                  <Avatar
                    sx={{
                      width: 40,
                      height: 40,
                      bgcolor: `${card.color}14`,
                      color: card.color,
                      flexShrink: 0,
                    }}
                  >
                    <Icon fontSize="small" />
                  </Avatar>

                  <Box sx={{ flex: 1, minWidth: 0 }}>
                    <Typography
                      variant="body2"
                      color="text.secondary"
                      sx={{ fontSize: '0.78rem', fontWeight: 600 }}
                      noWrap
                    >
                      {card.title}
                    </Typography>

                    <Typography
                      variant="h5"
                      fontWeight={700}
                      sx={{ mt: 0.25, fontSize: '1.4rem', color: '#0f172a' }}
                    >
                      {value}
                    </Typography>
                  </Box>
                </Box>
              </CardContent>
            </Card>
          );
        })}
      </Box>
      
      <Card sx={{ borderRadius: 2.5 }}>
        <CardContent sx={{ p: 2.5 }}>
          <Box sx={{ mb: 1.5 }}>
            <Typography variant="h6" fontWeight={600}>
              Recent Leave Requests
            </Typography>
            <Typography
              variant="body2"
              color="text.secondary"
              sx={{ fontSize: '0.8rem' }}
            >
              Latest employee leave applications
            </Typography>
          </Box>

          <Divider sx={{ mb: 2, borderColor: '#127582' }} />

          <DataTable
            columns={leaveRequestColumns}
            rows={recentRequests}
            getRowId={(row) => row.id || row._id}
            emptyMessage="No leave requests found"
            loading={loading}
          />
        </CardContent>
      </Card>
    </Box>
  );
};

export default Dashboard;


