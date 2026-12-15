import {
  AddRounded,
  ArrowBackRounded,
  DeleteOutlineRounded,
  EditOutlined,
  VisibilityOffRounded,
  VisibilityRounded,
} from '@mui/icons-material';
import {
  Alert,
  Box,
  Chip,
  Divider,
  IconButton,
  Paper,
  Stack,
  Typography,
  Tooltip,
  useTheme,
} from '@mui/material';
import { useFormik } from 'formik';
import { ChangeEvent, useEffect, useMemo, useState } from 'react';
import * as Yup from 'yup';

import Button from '../components/common/Button';
import ConfirmDialog from '../components/common/ConfirmDialog';
import DataTable, { Column } from '../components/common/DataTable';
import DatePicker from '../components/common/DatePicker';
import Input from '../components/common/Input';
import Loader from '../components/common/Loader';
import Pagination from '../components/common/Pagination';
import SearchBox from '../components/common/SearchBox';
import Select from '../components/common/Select';
import StatusBadge from '../components/ui/StatusBadge';
import useDebounce from '../hooks/useDebounce';
import { fetchDepartmentsRequest } from '../redux/departmentSlice';
import {
  createEmployeeRequest,
  deleteEmployeeRequest,
  fetchEmployeesRequest,
  fetchPasswordResetRequestsRequest,
  toggleTemporaryPasswordRequest,
  updateEmployeeRequest,
} from '../redux/employeeSlice';
import { useAppDispatch, useAppSelector } from '../redux/hooks';
import { BLUE_PALETTE } from '../theme';
import type {
  Employee,
  EmployeeFormValues,
  EmployeeQueryParams,
  SelectOption,
} from '../types';

const ROWS_PER_PAGE = 5;

const INITIAL_FORM_VALUES: EmployeeFormValues = {
  employeeId: '',
  name: '',
  email: '',
  phone: '',
  role: 'EMPLOYEE',
  department: '',
  designation: '',
  doj: '',
  leaveBalance: 20,
  status: 'Active',
};

const ROLE_OPTIONS: SelectOption[] = [
  { label: 'Employee', value: 'EMPLOYEE' },
  { label: 'Manager', value: 'MANAGER' },
];

const STATUS_OPTIONS: SelectOption[] = [
  { label: 'Active', value: 'Active' },
  { label: 'Inactive', value: 'Inactive' },
  { label: 'On Leave', value: 'On Leave' },
];

const validationSchema = Yup.object({
  employeeId: Yup.string().trim(),
  name: Yup.string()
    .trim()
    .matches(/^[A-Za-z\s]+$/, 'Name must contain letters only')
    .required('Employee name is required'),

  email: Yup.string()
    .trim()
    .email('Enter a valid email')
    .required('Email is required'),

  phone: Yup.string()
    .matches(/^[0-9]{10}$/, 'Enter a valid 10-digit phone number')
    .required('Phone number is required'),

  role: Yup.string()
    .oneOf(['EMPLOYEE', 'MANAGER'], 'Role must be Employee or Manager')
    .required('Please select a role'),

  department: Yup.string().required('Please select a department'),

  designation: Yup.string().trim().required('Designation is required'),

  doj: Yup.string().required('Date of joining is required'),

  leaveBalance: Yup.number()
    .typeError('Enter a valid number')
    .min(0, 'Leave balance cannot be negative')
    .required('Leave balance is required'),

  status: Yup.string().required('Please select a status'),
});

const Employees = () => {
  const theme = useTheme();
  const isDark = theme.palette.mode === 'dark';

  const dispatch = useAppDispatch();
  const {
    items: employees,
    total,
    loading,
    submitting,
    error,
    passwordResetRequests,
  } = useAppSelector((state) => state.employees);
  const departments = useAppSelector((state) => state.departments.items);

  const [search, setSearch] = useState('');
  const debouncedSearch = useDebounce(search, 350);

  const [page, setPage] = useState(1);
  const [sortBy, setSortBy] = useState('createdAt');
  const [sortOrder, setSortOrder] = useState<'asc' | 'desc'>('desc');

  const [showForm, setShowForm] = useState(false);
  const [selectedEmployee, setSelectedEmployee] = useState<Employee | null>(
    null,
  );

  const [deleteOpen, setDeleteOpen] = useState(false);
  const [deleteId, setDeleteId] = useState<string | null>(null);

  const queryParams = useMemo<EmployeeQueryParams>(
    () => ({
      search: debouncedSearch,
      page,
      limit: ROWS_PER_PAGE,
      sortBy,
      sortOrder,
    }),
    [debouncedSearch, page, sortBy, sortOrder],
  );

  useEffect(() => {
    dispatch(fetchDepartmentsRequest());
  }, [dispatch]);

  useEffect(() => {
    dispatch(fetchEmployeesRequest(queryParams));
  }, [dispatch, queryParams]);

  useEffect(() => {
    dispatch(fetchPasswordResetRequestsRequest());
    const timer = window.setInterval(
      () => dispatch(fetchPasswordResetRequestsRequest()),
      30000,
    );
    return () => window.clearInterval(timer);
  }, [dispatch]);

  const departmentOptions: SelectOption[] =
    departments.length > 0
      ? departments.map((dept) => ({ label: dept.name, value: dept.name }))
      : [
          { label: 'Development', value: 'Development' },
          { label: 'HR', value: 'HR' },
          { label: 'Marketing', value: 'Marketing' },
          { label: 'Finance', value: 'Finance' },
        ];

  const formik = useFormik<EmployeeFormValues>({
    enableReinitialize: true,
    initialValues: selectedEmployee
      ? {
          employeeId: selectedEmployee.employeeId || '',
          name: selectedEmployee.name || '',
          email: selectedEmployee.email || '',
          phone: selectedEmployee.phone || '',
          role: selectedEmployee.role || 'EMPLOYEE',
          department: selectedEmployee.department || '',
          designation: selectedEmployee.designation || '',
          doj: selectedEmployee.doj || '',
          leaveBalance: selectedEmployee.leaveBalance ?? 20,
          status: selectedEmployee.status || 'Active',
        }
      : INITIAL_FORM_VALUES,
    validationSchema,
    onSubmit: (values, { resetForm }) => {
      const payloadValues: EmployeeFormValues = {
        ...values,
        leaveBalance: Number(values.leaveBalance),
      };

      const onSuccess = () => {
        setShowForm(false);
        setSelectedEmployee(null);
        resetForm();
      };

      if (selectedEmployee) {
        const employeeId = String(
          selectedEmployee.id || selectedEmployee._id || '',
        );
        dispatch(
          updateEmployeeRequest({
            id: employeeId,
            values: payloadValues,
            params: queryParams,
            onSuccess,
          }),
        );
      } else {
        dispatch(
          createEmployeeRequest({
            values: payloadValues,
            params: queryParams,
            onSuccess,
          }),
        );
      }
    },
  });

  const handleOpenAdd = () => {
    setSelectedEmployee(null);
    formik.resetForm();
    setShowForm(true);
  };

  const handleOpenEdit = (employee: Employee) => {
    setSelectedEmployee(employee);
    setShowForm(true);
  };

  const handleCloseForm = () => {
    setShowForm(false);
    setSelectedEmployee(null);
    formik.resetForm();
  };

  const handleSort = (field: string) => {
    if (sortBy === field) {
      setSortOrder((prev) => (prev === 'asc' ? 'desc' : 'asc'));
    } else {
      setSortBy(field);
      setSortOrder('asc');
    }
    setPage(1);
  };

  const handleSearchChange = (event: ChangeEvent<HTMLInputElement>) => {
    setSearch(event.target.value);
    setPage(1);
  };

  const handleDeleteEmployee = () => {
    if (!deleteId) return;
    dispatch(
      deleteEmployeeRequest({
        id: deleteId,
        params: queryParams,
        onSuccess: () => {
          setDeleteOpen(false);
          setDeleteId(null);
        },
      }),
    );
  };

  const handleTemporaryPassword = (id: string, enabled: boolean) => {
    dispatch(
      toggleTemporaryPasswordRequest({
        id,
        enabled,
        params: queryParams,
      }),
    );
  };

  const columns: Column<Employee>[] = [
    { field: 'employeeId', headerName: 'Emp ID', sortable: true, nowrap: true },
    { field: 'name', headerName: 'Name', sortable: true, nowrap: true },
    { field: 'email', headerName: 'Email', sortable: true },
    { field: 'phone', headerName: 'Phone', nowrap: true },
    {
      field: 'role',
      headerName: 'Role',
      sortable: true,
      align: 'center',
      nowrap: true,
      render: (row) => (
        <Chip
          label={row.role === 'MANAGER' ? 'Manager' : 'Employee'}
          size="small"
          sx={{
            fontWeight: 700,
            fontSize: '0.72rem',
            bgcolor:
              row.role === 'MANAGER' ? BLUE_PALETTE[100] : BLUE_PALETTE[50],
            color:
              row.role === 'MANAGER' ? BLUE_PALETTE[700] : BLUE_PALETTE[900],
            border: `1px solid ${row.role === 'MANAGER' ? BLUE_PALETTE[300] : BLUE_PALETTE[200]}`,
          }}
        />
      ),
    },
    { field: 'department', headerName: 'Department', sortable: true, nowrap: true },
    { field: 'designation', headerName: 'Designation', sortable: true, nowrap: true },
    { field: 'doj', headerName: 'DOJ', sortable: true, nowrap: true },
    {
      field: 'leaveBalance',
      headerName: 'Balance',
      sortable: true,
      align: 'center',
      nowrap: true,
    },
    {
      field: 'status',
      headerName: 'Status',
      sortable: true,
      align: 'center',
      nowrap: true,
      render: (row) => <StatusBadge status={row.status} />,
    },
    {
      field: 'actions',
      headerName: 'Actions',
      align: 'center',
      nowrap: true,
      render: (row) => (
        <Stack direction="row" spacing={0.5} sx={{ justifyContent: 'center' }}>
          <IconButton
            size="small"
            onClick={() => handleOpenEdit(row)}
            aria-label="Edit employee"
            sx={{
              color: isDark ? BLUE_PALETTE[300] : BLUE_PALETTE[600],
              '&:hover': { bgcolor: isDark ? BLUE_PALETTE[800] : BLUE_PALETTE[50] },
            }}
          >
            <EditOutlined fontSize="small" />
          </IconButton>

          <Tooltip
            title={
              row.isTemporaryPassword
                ? 'Disable temporary phone password'
                : 'Enable temporary phone password'
            }
          >
            <span>
              <IconButton
                size="small"
                onClick={() =>
                  handleTemporaryPassword(
                    String(row.id || row._id || ''),
                    !row.isTemporaryPassword,
                  )
                }
                disabled={
                  submitting ||
                  (row.status === 'Inactive' && !row.isTemporaryPassword)
                }
                aria-label={
                  row.isTemporaryPassword
                    ? 'Disable temporary phone password'
                    : 'Enable temporary phone password'
                }
                sx={{
                  color: row.isTemporaryPassword
                    ? '#15803d'
                    : isDark
                      ? BLUE_PALETTE[300]
                      : BLUE_PALETTE[700],
                }}
              >
                {row.isTemporaryPassword ? (
                  <VisibilityRounded fontSize="small" />
                ) : (
                  <VisibilityOffRounded fontSize="small" />
                )}
              </IconButton>
            </span>
          </Tooltip>

          <IconButton
            size="small"
            onClick={() => {
              setDeleteId(String(row.id || row._id || ''));
              setDeleteOpen(true);
            }}
            aria-label="Delete employee"
            sx={{
              color: isDark ? '#F87171' : '#DC2626',
              '&:hover': {
                bgcolor: isDark ? 'rgba(220, 38, 38, 0.16)' : '#FEF2F2',
              },
            }}
          >
            <DeleteOutlineRounded fontSize="small" />
          </IconButton>
        </Stack>
      ),
    },
  ];

  if (loading && employees.length === 0) {
    return <Loader message="Loading employees..." />;
  }

  if (showForm) {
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
              {selectedEmployee ? 'Edit Employee' : 'Add New Employee'}
            </Typography>
            <Typography variant="body2" sx={{ color: 'text.secondary' }}>
              {selectedEmployee
                ? 'Update employee details and save changes'
                : 'Fill in the employee details below'}
            </Typography>
          </Box>

          <Button
            variant="outlined"
            color="secondary"
            startIcon={<ArrowBackRounded />}
            onClick={handleCloseForm}
          >
            Close
          </Button>
        </Box>

        <Paper
          sx={{
            p: { xs: 2.5, md: 3.5 },
            borderRadius: 3,
            border: `1px solid ${isDark ? BLUE_PALETTE[800] : BLUE_PALETTE[200]}`,
          }}
        >
          <Box component="form" onSubmit={formik.handleSubmit}>
            <Box
              sx={{
                display: 'grid',
                gridTemplateColumns: { xs: '1fr', md: 'repeat(2, 1fr)' },
                gap: 2.5,
              }}
            >
              <Input
                label="Employee ID (Auto-generated if blank)"
                name="employeeId"
                placeholder="e.g., EMP-007"
                value={formik.values.employeeId}
                onChange={formik.handleChange}
                onBlur={formik.handleBlur}
                error={Boolean(
                  formik.touched.employeeId && formik.errors.employeeId,
                )}
                helperText={
                  formik.touched.employeeId && formik.errors.employeeId
                }
              />

              <Input
                label="Employee Name"
                name="name"
                lettersOnly
                value={formik.values.name}
                onChange={formik.handleChange}
                onBlur={formik.handleBlur}
                error={Boolean(formik.touched.name && formik.errors.name)}
                helperText={formik.touched.name && formik.errors.name}
                required
              />

              <Input
                label="Email Address"
                name="email"
                type="email"
                value={formik.values.email}
                onChange={formik.handleChange}
                onBlur={formik.handleBlur}
                error={Boolean(formik.touched.email && formik.errors.email)}
                helperText={formik.touched.email && formik.errors.email}
                required
              />

              <Input
                label="Phone Number"
                name="phone"
                placeholder="10-digit mobile number"
                numbersOnly
                maxLength={10}
                value={formik.values.phone}
                onChange={formik.handleChange}
                onBlur={formik.handleBlur}
                error={Boolean(formik.touched.phone && formik.errors.phone)}
                helperText={formik.touched.phone && formik.errors.phone}
                required
              />

              <Select
                label="Role"
                name="role"
                value={formik.values.role}
                onChange={(event) =>
                  formik.setFieldValue('role', event.target.value)
                }
                onBlur={formik.handleBlur}
                options={ROLE_OPTIONS}
                error={Boolean(formik.touched.role && formik.errors.role)}
                helperText={formik.touched.role && formik.errors.role}
                required
              />

              <Select
                label="Department"
                name="department"
                value={formik.values.department}
                onChange={(event) =>
                  formik.setFieldValue('department', event.target.value)
                }
                onBlur={formik.handleBlur}
                options={departmentOptions}
                error={Boolean(
                  formik.touched.department && formik.errors.department,
                )}
                helperText={
                  formik.touched.department && formik.errors.department
                }
                required
              />

              <Input
                label="Designation"
                name="designation"
                value={formik.values.designation}
                onChange={formik.handleChange}
                onBlur={formik.handleBlur}
                error={Boolean(
                  formik.touched.designation && formik.errors.designation,
                )}
                helperText={
                  formik.touched.designation && formik.errors.designation
                }
                required
              />

              <DatePicker
                label="Date of Joining (DOJ)"
                name="doj"
                value={formik.values.doj}
                onChange={formik.handleChange}
                onBlur={formik.handleBlur}
                error={Boolean(formik.touched.doj && formik.errors.doj)}
                helperText={formik.touched.doj && formik.errors.doj}
                required
              />

              <Input
                label="Leave Balance"
                name="leaveBalance"
                type="number"
                value={formik.values.leaveBalance}
                onChange={formik.handleChange}
                onBlur={formik.handleBlur}
                error={Boolean(
                  formik.touched.leaveBalance && formik.errors.leaveBalance,
                )}
                helperText={
                  formik.touched.leaveBalance && formik.errors.leaveBalance
                }
              />

              <Select
                label="Status"
                name="status"
                value={formik.values.status}
                onChange={(event) =>
                  formik.setFieldValue('status', event.target.value)
                }
                onBlur={formik.handleBlur}
                options={STATUS_OPTIONS}
                error={Boolean(formik.touched.status && formik.errors.status)}
                helperText={formik.touched.status && formik.errors.status}
              />
            </Box>

            <Divider
              sx={{
                my: 3,
                borderColor: isDark ? BLUE_PALETTE[800] : BLUE_PALETTE[100],
              }}
            />

            <Box
              sx={{
                display: 'flex',
                flexDirection: 'row',
                justifyContent: 'flex-end',
                alignItems: 'center',
                gap: 1.5,
              }}
            >
              <Button
                variant="outlined"
                color="secondary"
                onClick={handleCloseForm}
              >
                Close
              </Button>

              <Button type="submit" variant="contained" loading={submitting}>
                {selectedEmployee ? 'Update Employee' : 'Save Employee'}
              </Button>
            </Box>
          </Box>
        </Paper>
      </Box>
    );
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
            Employees
          </Typography>
          <Typography variant="body2" sx={{ color: 'text.secondary' }}>
            Manage your organization&apos;s employees
          </Typography>
        </Box>

        <Button
          variant="contained"
          startIcon={<AddRounded />}
          onClick={handleOpenAdd}
        >
          Add Employee
        </Button>
      </Box>

      {error && (
        <Typography color="error" sx={{ mb: 2 }}>
          {error}
        </Typography>
      )}

      {passwordResetRequests.length > 0 && (
        <Alert severity="info" sx={{ mb: 2.5 }}>
          <Stack spacing={1.5}>
            <Typography sx={{ fontWeight: 700 }}>
              Employee password reset requests
            </Typography>
            {passwordResetRequests.map((request) => {
              return (
                <Box
                  key={request.id}
                  sx={{
                    display: 'flex',
                    justifyContent: 'space-between',
                    alignItems: { xs: 'flex-start', sm: 'center' },
                    flexDirection: { xs: 'column', sm: 'row' },
                    gap: 1,
                  }}
                >
                  <Typography variant="body2">
                    {request.name} ({request.email}) requested a password reset.
                  </Typography>
                  <Button
                    variant="contained"
                    disabled={submitting}
                    onClick={() =>
                      handleTemporaryPassword(request.accountId, true)
                    }
                  >
                    Enable phone temporary password
                  </Button>
                </Box>
              );
            })}
          </Stack>
        </Alert>
      )}

      <Paper
        sx={{
          p: 2.5,
          borderRadius: 3,
          border: `1px solid ${isDark ? BLUE_PALETTE[800] : BLUE_PALETTE[200]}`,
        }}
      >
        <Box
          sx={{
            display: 'flex',
            flexDirection: { xs: 'column', sm: 'row' },
            justifyContent: 'space-between',
            alignItems: { xs: 'stretch', sm: 'center' },
            gap: 2,
            mb: 2.5,
          }}
        >
          <Typography
            variant="h6"
            sx={{ fontWeight: 700, color: 'text.primary' }}
          >
            Employee List ({total})
          </Typography>

          <Box sx={{ width: { xs: '100%', sm: 280 } }}>
            <SearchBox
              value={search}
              onChange={handleSearchChange}
              placeholder="Search employees..."
              fullWidth
            />
          </Box>
        </Box>

        <DataTable<Employee>
          columns={columns}
          rows={employees}
          getRowId={(row) => String(row.id || row._id || '')}
          emptyMessage="No employees found"
          sortBy={sortBy}
          sortOrder={sortOrder}
          onSort={handleSort}
          loading={loading}
        />

        {total > 0 && (
          <Box sx={{ display: 'flex', justifyContent: 'flex-end', mt: 2 }}>
            <Pagination
              count={total}
              page={page}
              rowsPerPage={ROWS_PER_PAGE}
              onChange={setPage}
            />
          </Box>
        )}
      </Paper>

      <ConfirmDialog
        open={deleteOpen}
        onClose={() => setDeleteOpen(false)}
        onConfirm={handleDeleteEmployee}
        title="Delete Employee"
        message="Are you sure you want to delete this employee?"
        confirmText="Delete"
        cancelText="Cancel"
        loading={submitting}
      />
    </Box>
  );
};

export default Employees;
