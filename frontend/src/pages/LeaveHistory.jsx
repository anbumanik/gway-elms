import { useEffect, useState } from 'react';
import { useDispatch, useSelector } from 'react-redux';

import {Box,Typography,Paper,Stack,MenuItem,FormControl,InputLabel,Select as MuiSelect,Chip,} from '@mui/material';

import Loader from '../components/common/Loader';
import SearchBox from '../components/common/SearchBox';
import DataTable from '../components/common/DataTable';
import Pagination from '../components/common/Pagination';
import StatusBadge from '../components/ui/StatusBadge';

import usePagination from '../hooks/usePagination';

import { fetchLeaveHistoryRequest } from '../redux/leaveRequestSlice';


const STATUS_OPTIONS = [
  { value: 'All', label: 'All Statuses' },
  { value: 'Approved', label: 'Approved' },
  { value: 'Rejected', label: 'Rejected' },
  { value: 'Cancelled', label: 'Cancelled' },
];

const TABLE_COLUMNS = [
  { field: 'employeeName', headerName: 'Employee' },
  { field: 'leaveType', headerName: 'Leave Type' },
  { field: 'fromDate', headerName: 'From Date' },
  { field: 'toDate', headerName: 'To Date' },
  {
    field: 'days',
    headerName: 'Days',
    render: (row) => `${row.days || 1} Days`,
  },
  {
    field: 'leaveBalance',
    headerName: 'Leave Balance',
    render: (row) => {
      const balance = row.leaveBalance ?? 20;
      return (
        <Chip
          label={`${balance} Days Left`}
          size="small"
          sx={{
            bgcolor: balance > 5 ? '#f0fdf4' : balance > 0 ? '#fffbeb' : '#fef2f2',
            color: balance > 5 ? '#15803d' : balance > 0 ? '#b45309' : '#b91c1c',
            border: `1px solid ${balance > 5 ? '#bbf7d0' : balance > 0 ? '#fde68a' : '#fecaca'}`,
            fontWeight: 600,
            fontSize: '0.75rem',
          }}
        />
      );
    },
  },
  { field: 'reason', headerName: 'Reason' },
  { field: 'comments', headerName: 'Comments' },
  {
    field: 'status',
    headerName: 'Status',
    render: (row) => <StatusBadge status={row.status} />,
  },
];

function LeaveHistory() {
  const dispatch = useDispatch();
  const { history, loading, error } = useSelector(
    (state) => state.leaveRequests
  );

  const [search, setSearch] = useState('');
  const [statusFilter, setStatusFilter] = useState('All');
  const { page, setPage, resetPage, rowsPerPage, paginate } = usePagination(5);

  useEffect(() => {
    dispatch(fetchLeaveHistoryRequest());
  }, [dispatch]);

  const handleSearchChange = (event) => {
    setSearch(event.target.value);
    resetPage();
  };

  const handleStatusChange = (event) => {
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
      <Box sx={{ mb: 3 ,margin: 2}}>
        <Typography variant="h5" fontWeight={700}>
          Leave History
        </Typography>
      </Box>

      {error && (
        <Typography color="error" sx={{ mb: 2 }}>
          {error}
        </Typography>
      )}

      <Paper sx={{ p: 2, borderRadius: 3 }}>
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

        <DataTable
          columns={TABLE_COLUMNS}
          rows={paginatedHistory}
          getRowId={(row) => row.id || row._id}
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
