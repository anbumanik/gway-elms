import {
  AddRounded,
  CancelOutlined,
  CheckCircleOutlineRounded,
  EditOutlined,
  HighlightOffRounded,
} from '@mui/icons-material';
import {
  Box,
  Chip,
  Divider,
  IconButton,
  Paper,
  Stack,
  Typography,
  useTheme,
} from '@mui/material';
import dayjs from 'dayjs';
import { useFormik } from 'formik';
import { ChangeEvent, useEffect, useState } from 'react';
import * as Yup from 'yup';

import Button from '../components/common/Button';
import ConfirmDialog from '../components/common/ConfirmDialog';
import DataTable, { Column } from '../components/common/DataTable';
import DatePicker from '../components/common/DatePicker';
import Input from '../components/common/Input';
import Loader from '../components/common/Loader';
import Modal from '../components/common/Modal';
import Pagination from '../components/common/Pagination';
import SearchBox from '../components/common/SearchBox';
import Select from '../components/common/Select';
import StatusBadge from '../components/ui/StatusBadge';
import useModal from '../hooks/useModal';
import usePagination from '../hooks/usePagination';
import { fetchEmployeesRequest } from '../redux/employeeSlice';
import { useAppDispatch, useAppSelector } from '../redux/hooks';
import {
  cancelLeaveRequest,
  createLeaveRequest,
  fetchLeaveRequestsRequest,
  reviewLeaveRequest,
  updateLeaveRequest,
} from '../redux/leaveRequestSlice';
import { fetchLeaveTypesRequest } from '../redux/leaveTypeSlice';
import { BLUE_PALETTE } from '../theme';
import type {
  LeaveRequest,
  LeaveRequestFormValues,
  LeaveRequestStatus,
  SelectOption,
} from '../types';

interface StatusSummaryStyle {
  bg: string;
  border: string;
  color: string;
  badgeBg: string;
}

const STATUS_SUMMARY_CONFIG: Record<LeaveRequestStatus, StatusSummaryStyle> = {
  Pending: {
    bg: '#FFFBEB',
    border: '#FDE68A',
    color: '#B45309',
    badgeBg: '#FEF3C7',
  },
  Approved: {
    bg: '#F0FDF4',
    border: '#BBF7D0',
    color: '#15803D',
    badgeBg: '#DCFCE7',
  },
  Rejected: {
    bg: '#FEF2F2',
    border: '#FECACA',
    color: '#DC2626',
    badgeBg: '#FEE2E2',
  },
  Cancelled: {
    bg: BLUE_PALETTE[50],
    border: BLUE_PALETTE[200],
    color: BLUE_PALETTE[800],
    badgeBg: BLUE_PALETTE[100],
  },
};

const SUMMARY_STATUSES: LeaveRequestStatus[] = [
  'Pending',
  'Approved',
  'Rejected',
  'Cancelled',
];

function LeaveRequests() {
  const theme = useTheme();
  const isDark = theme.palette.mode === 'dark';

  const dispatch = useAppDispatch();

  const user = useAppSelector((state) => state.auth.user);
  const { items: requests, loading, submitting, error } = useAppSelector(
    (state) => state.leaveRequests,
  );
  const leaveTypes = useAppSelector((state) => state.leaveTypes.items);
  const employees = useAppSelector((state) => state.employees.items);

  const canReview = user?.role === 'MANAGER' || user?.role === 'ADMIN';
  const isEmployee = user?.role === 'EMPLOYEE';

  const [search, setSearch] = useState('');
  const { page, setPage, resetPage, rowsPerPage, paginate } = usePagination(5);

  const {
    open: modalOpen,
    selectedItem: selectedRequest,
    openModal,
    closeModal,
  } = useModal<LeaveRequest>();

  const [cancelOpen, setCancelOpen] = useState(false);
  const [cancelId, setCancelId] = useState<string | null>(null);

  const [decisionOpen, setDecisionOpen] = useState(false);
  const [decision, setDecision] = useState<'Approved' | 'Rejected'>('Approved');
  const [decisionRequest, setDecisionRequest] = useState<LeaveRequest | null>(
    null,
  );
  const [managerComment, setManagerComment] = useState('');

  useEffect(() => {
    dispatch(fetchLeaveRequestsRequest());
    dispatch(fetchLeaveTypesRequest());
    dispatch(fetchEmployeesRequest({ all: 'true' }));
  }, [dispatch]);

  const leaveTypeOptions: SelectOption[] =
    leaveTypes.length > 0
      ? leaveTypes
          .filter((lt) => lt.status === 'Active')
          .map((lt) => ({ label: lt.name, value: lt.name }))
      : [
          { label: 'Casual', value: 'Casual' },
          { label: 'Sick', value: 'Sick' },
          { label: 'Earned', value: 'Earned' },
          { label: 'Maternity', value: 'Maternity' },
        ];

  const employeeOptions: SelectOption[] = employees.map((emp) => ({
    label: `${emp.name} (${emp.employeeId})`,
    value: emp.name,
  }));

  const formik = useFormik<LeaveRequestFormValues>({
    enableReinitialize: true,
    initialValues: {
      employeeName:
        selectedRequest?.employeeName || (isEmployee ? user?.name || '' : ''),
      leaveType: selectedRequest?.leaveType || '',
      fromDate: selectedRequest?.fromDate || '',
      toDate: selectedRequest?.toDate || '',
      reason: selectedRequest?.reason || '',
    },
    validationSchema: Yup.object({
      employeeName: Yup.string().trim().required('Employee is required'),
      leaveType: Yup.string().required('Leave type is required'),
      fromDate: Yup.string().required('From date is required'),
      toDate: Yup.string()
        .required('To date is required')
        .test(
          'valid-date-range',
          'To date must be on or after from date',
          function (value) {
            const fromDate = this.parent.fromDate as string | undefined;
            return (
              !value ||
              !fromDate ||
              !dayjs(value).isBefore(dayjs(fromDate), 'day')
            );
          },
        ),
      reason: Yup.string()
        .trim()
        .min(5, 'Reason must contain at least 5 characters')
        .required('Reason is required'),
    }),

    onSubmit: (values, { resetForm }) => {
      const matchedEmployee = employees.find(
        (emp) => emp.name === values.employeeName,
      );

      const payloadValues: LeaveRequestFormValues = {
        ...values,
        employeeRef: matchedEmployee?._id || '',
        employeeId: matchedEmployee?.employeeId || '',
      };

      const onSuccess = () => {
        closeModal();
        resetForm();
      };

      if (selectedRequest) {
        const id = String(selectedRequest.id || selectedRequest._id || '');
        dispatch(updateLeaveRequest({ id, values: payloadValues, onSuccess }));
      } else {
        dispatch(createLeaveRequest({ values: payloadValues, onSuccess }));
      }
    },
  });

  const selectedEmp = employees.find(
    (emp) =>
      (emp.name &&
        formik.values.employeeName &&
        emp.name.toLowerCase() === formik.values.employeeName.toLowerCase()) ||
      (emp.email &&
        user?.email &&
        emp.email.toLowerCase() === user.email.toLowerCase()) ||
      (emp.name &&
        user?.name &&
        emp.name.toLowerCase() === user.name.toLowerCase()),
  );

  const handleCloseModal = () => {
    closeModal();
    formik.resetForm();
  };

  const handleEdit = (request: LeaveRequest) => {
    if (request.status !== 'Pending') return;
    openModal(request);
  };

  const handleCancelRequest = () => {
    if (!cancelId) return;
    dispatch(
      cancelLeaveRequest({
        id: cancelId,
        onSuccess: () => {
          setCancelOpen(false);
          setCancelId(null);
        },
      }),
    );
  };

  const openDecisionDialog = (
    request: LeaveRequest,
    nextDecision: 'Approved' | 'Rejected',
  ) => {
    setDecisionRequest(request);
    setDecision(nextDecision);
    setManagerComment('');
    setDecisionOpen(true);
  };

  const handleDecision = () => {
    if (!decisionRequest) return;
    const id = String(decisionRequest.id || decisionRequest._id || '');

    dispatch(
      reviewLeaveRequest({
        id,
        values: {
          status: decision,
          comments: managerComment.trim(),
        },
        onSuccess: () => {
          setDecisionOpen(false);
          setDecisionRequest(null);
          setManagerComment('');
        },
      }),
    );
  };

  const filteredRequests = requests.filter((request) =>
    (request.leaveType || '').toLowerCase().includes(search.toLowerCase()),
  );

  const paginatedRequests = paginate(filteredRequests);

  const columns: Column<LeaveRequest>[] = [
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
    {
      field: 'actions',
      headerName: 'Actions',
      align: 'center',
      nowrap: true,
      render: (row) => {
        const currentUserId = user?.id || user?._id || user?.userId;
        const isApplicant =
          user?.role === 'EMPLOYEE' &&
          ((row.userId &&
            currentUserId &&
            String(row.userId) === String(currentUserId)) ||
            (row.employeeName &&
              user?.name &&
              row.employeeName.trim().toLowerCase() ===
                user.name.trim().toLowerCase()));

        return (
          <Stack direction="row" spacing={0.5} sx={{ justifyContent: 'center' }}>
            {row.status === 'Pending' && (
              <>
                {isApplicant && (
                  <IconButton
                    size="small"
                    onClick={() => handleEdit(row)}
                    aria-label="Edit request"
                    title="Edit Pending Request"
                    sx={{
                      color: isDark ? BLUE_PALETTE[300] : BLUE_PALETTE[600],
                      '&:hover': {
                        bgcolor: isDark ? BLUE_PALETTE[800] : BLUE_PALETTE[50],
                      },
                    }}
                  >
                    <EditOutlined fontSize="small" />
                  </IconButton>
                )}

                {isApplicant && (
                  <IconButton
                    size="small"
                    onClick={() => {
                      setCancelId(String(row.id || row._id || ''));
                      setCancelOpen(true);
                    }}
                    aria-label="Cancel request"
                    title="Cancel Request"
                    sx={{
                      color: isDark ? '#FBBF24' : '#D97706',
                      '&:hover': {
                        bgcolor: isDark
                          ? 'rgba(217, 119, 6, 0.16)'
                          : '#FFFBEB',
                      },
                    }}
                  >
                    <CancelOutlined fontSize="small" />
                  </IconButton>
                )}

                {canReview && (
                  <>
                    <IconButton
                      size="small"
                      onClick={() => openDecisionDialog(row, 'Approved')}
                      aria-label="Approve request"
                      title="Approve Request"
                      sx={{
                        color: isDark ? '#4ADE80' : '#15803D',
                        '&:hover': {
                          bgcolor: isDark
                            ? 'rgba(21, 128, 61, 0.16)'
                            : '#F0FDF4',
                        },
                      }}
                    >
                      <CheckCircleOutlineRounded fontSize="small" />
                    </IconButton>

                    <IconButton
                      size="small"
                      onClick={() => openDecisionDialog(row, 'Rejected')}
                      aria-label="Reject request"
                      title="Reject Request"
                      sx={{
                        color: isDark ? '#F87171' : '#DC2626',
                        '&:hover': {
                          bgcolor: isDark
                            ? 'rgba(220, 38, 38, 0.16)'
                            : '#FEF2F2',
                        },
                      }}
                    >
                      <HighlightOffRounded fontSize="small" />
                    </IconButton>
                  </>
                )}
              </>
            )}
          </Stack>
        );
      },
    },
  ];

  if (loading && requests.length === 0) {
    return <Loader message="Loading leave requests..." />;
  }

  return (
    <Box>
      <Box
        sx={{
          display: 'flex',
          flexDirection: { xs: 'column', sm: 'row' },
          justifyContent: 'space-between',
          alignItems: { xs: 'flex-start', sm: 'center' },
          gap: 2,
          mb: 3,
        }}
      >
        <Box>
          <Typography
            variant="h5"
            sx={{ fontWeight: 700, color: 'text.primary' }}
          >
            Leave Requests
          </Typography>
        </Box>

        <Button startIcon={<AddRounded />} onClick={() => openModal(null)}>
          Apply for Leave
        </Button>
      </Box>

      <Stack direction="row" spacing={1.5} sx={{ mb: 2.5, flexWrap: 'wrap' }}>
        {SUMMARY_STATUSES.map((status) => {
          const config = STATUS_SUMMARY_CONFIG[status];
          const count = requests.filter(
            (request) => request.status === status,
          ).length;
          return (
            <Chip
              key={status}
              label={
                <Box sx={{ display: 'flex', alignItems: 'center', gap: 1 }}>
                  <span>{status}</span>
                  <Box
                    component="span"
                    sx={{
                      px: 0.9,
                      py: 0.15,
                      borderRadius: '10px',
                      bgcolor: config.badgeBg,
                      fontWeight: 700,
                      fontSize: '0.75rem',
                      lineHeight: 1.4,
                    }}
                  >
                    {count}
                  </Box>
                </Box>
              }
              sx={{
                bgcolor: config.bg,
                color: config.color,
                border: `1px solid ${config.border}`,
                fontWeight: 600,
                fontSize: '0.8125rem',
                height: 32,
                borderRadius: '16px',
                boxShadow: '0 1px 2px rgba(15, 23, 42, 0.04)',
                '&:hover': {
                  bgcolor: config.bg,
                },
              }}
            />
          );
        })}
      </Stack>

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
        <Box sx={{ mb: 2, maxWidth: 350 }}>
          <SearchBox
            value={search}
            onChange={(event: ChangeEvent<HTMLInputElement>) => {
              setSearch(event.target.value);
              resetPage();
            }}
            placeholder="Search by leave type..."
            fullWidth
          />
        </Box>

        <DataTable<LeaveRequest>
          columns={columns}
          rows={paginatedRequests}
          getRowId={(row) => String(row.id || row._id || '')}
          emptyMessage="No leave requests found"
          loading={loading}
        />

        {filteredRequests.length > 0 && (
          <Box sx={{ mt: 2, display: 'flex', justifyContent: 'flex-end' }}>
            <Pagination
              count={filteredRequests.length}
              page={page}
              onChange={setPage}
              rowsPerPage={rowsPerPage}
            />
          </Box>
        )}
      </Paper>

      <Modal
        open={modalOpen}
        onClose={handleCloseModal}
        title={selectedRequest ? 'Edit Leave Request' : 'Apply for Leave'}
      >
        <Box component="form" onSubmit={formik.handleSubmit}>
          <Stack spacing={2}>
            {!isEmployee && employeeOptions.length > 0 ? (
              <Select
                label="Employee"
                name="employeeName"
                value={formik.values.employeeName}
                onChange={(event) =>
                  formik.setFieldValue('employeeName', event.target.value)
                }
                onBlur={formik.handleBlur}
                options={employeeOptions}
                error={Boolean(
                  formik.touched.employeeName && formik.errors.employeeName,
                )}
                helperText={
                  formik.touched.employeeName && formik.errors.employeeName
                }
                required
              />
            ) : (
              <Input
                label="Employee Name"
                name="employeeName"
                disabled={isEmployee}
                value={formik.values.employeeName}
                onChange={formik.handleChange}
                onBlur={formik.handleBlur}
                error={Boolean(
                  formik.touched.employeeName && formik.errors.employeeName,
                )}
                helperText={
                  formik.touched.employeeName && formik.errors.employeeName
                }
                required
              />
            )}

            {selectedEmp && (
              <Box
                sx={{
                  p: 1.5,
                  borderRadius: 2,
                  bgcolor:
                    (selectedEmp.leaveBalance ?? 20) > 0
                      ? '#f0fdf4'
                      : '#fef2f2',
                  border: `1px solid ${(selectedEmp.leaveBalance ?? 20) > 0 ? '#bbf7d0' : '#fecaca'}`,
                  display: 'flex',
                  justifyContent: 'space-between',
                  alignItems: 'center',
                }}
              >
                <Typography
                  variant="body2"
                  sx={{
                    color:
                      (selectedEmp.leaveBalance ?? 20) > 0
                        ? '#166534'
                        : '#991b1b',
                    fontWeight: 600,
                  }}
                >
                  Available Leave Balance:
                </Typography>
                <Typography
                  variant="body2"
                  sx={{
                    color:
                      (selectedEmp.leaveBalance ?? 20) > 0
                        ? '#15803d'
                        : '#b91c1c',
                    fontWeight: 700,
                  }}
                >
                  {selectedEmp.leaveBalance ?? 20} Days Remaining
                </Typography>
              </Box>
            )}

            <Select
              label="Leave Type"
              name="leaveType"
              value={formik.values.leaveType}
              onChange={(event) =>
                formik.setFieldValue('leaveType', event.target.value)
              }
              onBlur={formik.handleBlur}
              options={leaveTypeOptions}
              error={Boolean(
                formik.touched.leaveType && formik.errors.leaveType,
              )}
              helperText={formik.touched.leaveType && formik.errors.leaveType}
              required
            />

            <DatePicker
              label="From Date"
              name="fromDate"
              value={formik.values.fromDate}
              onChange={formik.handleChange}
              onBlur={formik.handleBlur}
              error={Boolean(
                formik.touched.fromDate && formik.errors.fromDate,
              )}
              helperText={formik.touched.fromDate && formik.errors.fromDate}
              required
            />

            <DatePicker
              label="To Date"
              name="toDate"
              value={formik.values.toDate}
              onChange={formik.handleChange}
              onBlur={formik.handleBlur}
              minDate={formik.values.fromDate}
              error={Boolean(formik.touched.toDate && formik.errors.toDate)}
              helperText={formik.touched.toDate && formik.errors.toDate}
              required
            />

            <Input
              label="Reason"
              name="reason"
              multiline
              rows={2}
              value={formik.values.reason}
              onChange={formik.handleChange}
              onBlur={formik.handleBlur}
              error={Boolean(formik.touched.reason && formik.errors.reason)}
              helperText={formik.touched.reason && formik.errors.reason}
              required
            />

            <Box
              sx={{
                display: 'flex',
                flexDirection: 'row',
                justifyContent: 'flex-end',
                gap: 1.5,
              }}
            >
              <Button
                color="secondary"
                variant="outlined"
                onClick={handleCloseModal}
              >
                Cancel
              </Button>

              <Button type="submit" loading={submitting}>
                {selectedRequest ? 'Update Request' : 'Submit Request'}
              </Button>
            </Box>
          </Stack>
        </Box>
      </Modal>

      <ConfirmDialog
        open={cancelOpen}
        onClose={() => setCancelOpen(false)}
        onConfirm={handleCancelRequest}
        title="Cancel Leave Request"
        message="Are you sure you want to cancel this pending request?"
        confirmText="Yes, Cancel"
        cancelText="No"
        loading={submitting}
      />

      <Modal
        open={decisionOpen}
        onClose={() => setDecisionOpen(false)}
        title={`${decision} Leave Request`}
      >
        <Stack spacing={2}>
          {decisionRequest && (
            <Box
              sx={{
                p: 2,
                borderRadius: 2,
                bgcolor: isDark ? BLUE_PALETTE[950] : BLUE_PALETTE[50],
                border: `1px solid ${isDark ? BLUE_PALETTE[700] : BLUE_PALETTE[200]}`,
              }}
            >
              <Stack spacing={1}>
                <Box sx={{ display: 'flex', justifyContent: 'space-between' }}>
                  <Typography variant="body2" color="text.secondary">
                    Employee:
                  </Typography>
                  <Typography variant="body2" sx={{ fontWeight: 600 }}>
                    {decisionRequest.employeeName}
                  </Typography>
                </Box>

                <Box sx={{ display: 'flex', justifyContent: 'space-between' }}>
                  <Typography variant="body2" color="text.secondary">
                    Leave Type:
                  </Typography>
                  <Typography variant="body2" sx={{ fontWeight: 600 }}>
                    {decisionRequest.leaveType}
                  </Typography>
                </Box>

                <Box sx={{ display: 'flex', justifyContent: 'space-between' }}>
                  <Typography variant="body2" color="text.secondary">
                    Duration:
                  </Typography>
                  <Typography variant="body2" sx={{ fontWeight: 600 }}>
                    {decisionRequest.fromDate} to {decisionRequest.toDate}
                  </Typography>
                </Box>

                <Divider sx={{ my: 0.5 }} />

                <Box
                  sx={{
                    display: 'flex',
                    justifyContent: 'space-between',
                    alignItems: 'center',
                  }}
                >
                  <Typography variant="body2" color="text.secondary">
                    Requested Days:
                  </Typography>
                  <Typography
                    variant="body2"
                    sx={{ fontWeight: 700, color: BLUE_PALETTE[600] }}
                  >
                    {decisionRequest.days || 1} Days
                  </Typography>
                </Box>

                <Box
                  sx={{
                    display: 'flex',
                    justifyContent: 'space-between',
                    alignItems: 'center',
                  }}
                >
                  <Typography variant="body2" color="text.secondary">
                    Current Leave Balance:
                  </Typography>
                  <Typography
                    variant="body2"
                    sx={{
                      fontWeight: 700,
                      color:
                        (decisionRequest.leaveBalance ?? 20) > 0
                          ? '#15803D'
                          : '#DC2626',
                    }}
                  >
                    {decisionRequest.leaveBalance ?? 20} Days Remaining
                  </Typography>
                </Box>

                {decision === 'Approved' && (
                  <Box
                    sx={{
                      display: 'flex',
                      justifyContent: 'space-between',
                      alignItems: 'center',
                    }}
                  >
                    <Typography variant="body2" color="text.secondary">
                      Balance After Approval:
                    </Typography>
                    <Typography
                      variant="body2"
                      sx={{
                        fontWeight: 700,
                        color:
                          Math.max(
                            0,
                            (decisionRequest.leaveBalance ?? 20) -
                              (decisionRequest.days || 1),
                          ) > 0
                            ? BLUE_PALETTE[500]
                            : '#DC2626',
                      }}
                    >
                      {Math.max(
                        0,
                        (decisionRequest.leaveBalance ?? 20) -
                          (decisionRequest.days || 1),
                      )}{' '}
                      Days Left
                    </Typography>
                  </Box>
                )}
              </Stack>
            </Box>
          )}

          <Typography variant="body2" color="text.secondary">
            Add a comment for this decision (optional).
          </Typography>

          <Input
            label="Manager Comment"
            value={managerComment}
            onChange={(event) => setManagerComment(event.target.value)}
            multiline
            rows={2}
          />

          <Box
            sx={{
              display: 'flex',
              flexDirection: 'row',
              justifyContent: 'flex-end',
              gap: 1.5,
            }}
          >
            <Button
              variant="outlined"
              color="secondary"
              onClick={() => setDecisionOpen(false)}
            >
              Cancel
            </Button>

            <Button
              color={decision === 'Approved' ? 'success' : 'error'}
              onClick={handleDecision}
              loading={submitting}
            >
              Confirm {decision}
            </Button>
          </Box>
        </Stack>
      </Modal>
    </Box>
  );
}

export default LeaveRequests;
