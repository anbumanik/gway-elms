import {
  Box,
  Chip,
  FormControl,
  InputLabel,
  MenuItem,
  Paper,
  Select as MuiSelect,
  SelectChangeEvent,
  Stack,
  Typography,
  useTheme,
} from '@mui/material';
import { ChangeEvent, useEffect, useState } from 'react';

import DataTable, { Column } from '../components/common/DataTable';
import Loader from '../components/common/Loader';
import Pagination from '../components/common/Pagination';
import SearchBox from '../components/common/SearchBox';
import StatusBadge from '../components/ui/StatusBadge';
import usePagination from '../hooks/usePagination';
import { useAppDispatch, useAppSelector } from '../redux/hooks';
import { fetchLeaveHistoryRequest } from '../redux/leaveRequestSlice';
import { BLUE_PALETTE } from '../theme';
import type { LeaveRequest, SelectOption } from '../types';

const STATUS_OPTIONS: SelectOption[] = [
  { value: 'All', label: 'All Statuses' },
  { value: 'Approved', label: 'Approved' },
  { value: 'Rejected', label: 'Rejected' },
  { value: 'Cancelled', label: 'Cancelled' },
];

const TABLE_COLUMNS: Column<LeaveRequest>[] = [
  { field: 'employeeName', headerName: 'Employee', nowrap: true },
  { field: 'leaveType', headerName: 'Leave Type', nowrap: true },
  { field: 'fromDate', headerName: 'From Date', nowrap: true },
  { field: 'toDate', headerName: 'To Date', nowrap: true },
  {
    field: 'days',
    headerName: 'Days',
    align: 'center',
    nowrap: true,
    render: (row) => `${row.days || 1} Days`,
  },
  {
    field: 'leaveBalance',
    headerName: 'Leave Balance',
    align: 'center',
    nowrap: true,
    render: (row) => {
      const balance = row.leaveBalance ?? 20;
      return (
        <Chip
          label={`${balance} Days Left`}
          size="small"
          sx={{
            bgcolor:
              balance > 5 ? '#f0fdf4' : balance > 0 ? '#fffbeb' : '#fef2f2',
            color:
              balance > 5 ? '#15803d' : balance > 0 ? '#b45309' : '#b91c1c',
            border: `1px solid ${balance > 5 ? '#bbf7d0' : balance > 0 ? '#fde68a' : '#fecaca'}`,
            fontWeight: 600,
            fontSize: '0.75rem',
          }}
        />
      );
    },
  },
  { field: 'reason', headerName: 'Reason', maxWidth: 220 },
  { field: 'comments', headerName: 'Comments', maxWidth: 220 },
  {
    field: 'status',
    headerName: 'Status',
    align: 'center',
    nowrap: true,
    render: (row) => <StatusBadge status={row.status} />,
  },
];

function LeaveHistory() {
  const theme = useTheme();
  const isDark = theme.palette.mode === 'dark';

  const dispatch = useAppDispatch();
  const { history, loading, error } = useAppSelector(
    (state) => state.leaveRequests,
  );

  const [search, setSearch] = useState('');
  const [statusFilter, setStatusFilter] = useState('All');
  const { page, setPage, resetPage, rowsPerPage, paginate } = usePagination(5);

  useEffect(() => {
    dispatch(fetchLeaveHistoryRequest());
  }, [dispatch]);

  const handleSearchChange = (event: ChangeEvent<HTMLInputElement>) => {
    setSearch(event.target.value);
    resetPage();
  };

  const handleStatusChange = (event: SelectChangeEvent<string>) => {
    setStatusFilter(event.target.value);
    resetPage();
  };

  const filteredHistory = history.filter((request) => {
    const searchText = [
      request.employeeName,
      request.leaveType,
      request.reason,
      request.comments,
    ]
      .join(' ')
      .toLowerCase();

    const matchesSearch = searchText.includes(search.toLowerCase());
    const matchesStatus =
      statusFilter === 'All' || request.status === statusFilter;

    return matchesSearch && matchesStatus;
  });

  const paginatedHistory = paginate(filteredHistory);

  if (loading && history.length === 0) {
    return <Loader message="Loading leave history..." />;
  }

  return (
    <Box>
      <Box sx={{ mb: 3, margin: 2 }}>
        <Typography
          variant="h5"
          sx={{ fontWeight: 700, color: 'text.primary' }}
        >
          Leave History
        </Typography>
      </Box>

      {error && (
        <Typography color="error" sx={{ mb: 2 }}>
          {error}
        </Typography>
      )}

      <Paper
        sx={{
          p: 2,
          borderRadius: 3,
          border: `1px solid ${isDark ? BLUE_PALETTE[800] : BLUE_PALETTE[200]}`,
        }}
      >
        <Stack
          direction={{ xs: 'column', sm: 'row' }}
          spacing={2}
          sx={{ mb: 3 }}
        >
          <Box sx={{ flex: 1 }}>
            <SearchBox
              value={search}
              onChange={handleSearchChange}
              placeholder="Search employee or leave type..."
              fullWidth
            />
          </Box>

          <FormControl sx={{ minWidth: 180 }} size="small">
            <InputLabel id="leave-status-label">Filter by Status</InputLabel>

            <MuiSelect
              labelId="leave-status-label"
              value={statusFilter}
              label="Filter by Status"
              onChange={handleStatusChange}
            >
              {STATUS_OPTIONS.map((option) => (
                <MenuItem key={option.value} value={option.value}>
                  {option.label}
                </MenuItem>
              ))}
            </MuiSelect>
          </FormControl>
        </Stack>

        <DataTable<LeaveRequest>
          columns={TABLE_COLUMNS}
          rows={paginatedHistory}
          getRowId={(row) => String(row.id || row._id || '')}
          emptyMessage="No leave history found"
          loading={loading}
        />

        {filteredHistory.length > 0 && (
          <Box sx={{ mt: 2, display: 'flex', justifyContent: 'flex-end' }}>
            <Pagination
              count={filteredHistory.length}
              page={page}
              onChange={setPage}
              rowsPerPage={rowsPerPage}
            />
          </Box>
        )}
      </Paper>
    </Box>
  );
}

export default LeaveHistory;
