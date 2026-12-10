import { useEffect, useMemo, useState } from 'react';
import { useDispatch, useSelector } from 'react-redux';
import { useFormik } from 'formik';
import * as Yup from 'yup';

import {Box,Typography,Paper,Stack,IconButton,Divider,Chip,} from '@mui/material';
import { Add, Edit, Delete, ArrowBack } from '@mui/icons-material';

import Button from '../components/common/Button';
import Input from '../components/common/Input';
import Select from '../components/common/Select';
import DatePicker from '../components/common/DatePicker';
import Loader from '../components/common/Loader';
import SearchBox from '../components/common/SearchBox';
import DataTable from '../components/common/DataTable';
import Pagination from '../components/common/Pagination';
import ConfirmDialog from '../components/common/ConfirmDialog';
import StatusBadge from '../components/ui/StatusBadge';

import useDebounce from '../hooks/useDebounce';

import {fetchEmployeesRequest,createEmployeeRequest,updateEmployeeRequest,deleteEmployeeRequest,} from '../redux/employeeSlice';
import { fetchDepartmentsRequest } from '../redux/departmentSlice';

const ROWS_PER_PAGE = 5;

const INITIAL_FORM_VALUES = {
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

const ROLE_OPTIONS = [
  { label: 'Employee', value: 'EMPLOYEE' },
  { label: 'Manager', value: 'MANAGER' },
];

const STATUS_OPTIONS = [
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
  const dispatch = useDispatch();
  const { items: employees, total, loading, submitting, error } = useSelector(
    (state) => state.employees
  );
  const departments = useSelector((state) => state.departments.items);

  const [search, setSearch] = useState('');
  const debouncedSearch = useDebounce(search, 350);

  const [page, setPage] = useState(1);
  const [sortBy, setSortBy] = useState('createdAt');
  const [sortOrder, setSortOrder] = useState('desc');

  const [showForm, setShowForm] = useState(false);
  const [selectedEmployee, setSelectedEmployee] = useState(null);

  const [deleteOpen, setDeleteOpen] = useState(false);
  const [deleteId, setDeleteId] = useState(null);

  const queryParams = useMemo(
    () => ({
      search: debouncedSearch,
      page,
      limit: ROWS_PER_PAGE,
      sortBy,
      sortOrder,
    }),
    [debouncedSearch, page, sortBy, sortOrder]
  );

  useEffect(() => {
    dispatch(fetchDepartmentsRequest());
  }, [dispatch]);

  useEffect(() => {
    dispatch(fetchEmployeesRequest(queryParams));
  }, [dispatch, queryParams]);

  const departmentOptions =
    departments.length > 0
      ? departments.map((dept) => ({ label: dept.name, value: dept.name }))
      : [
          { label: 'Development', value: 'Development' },
          { label: 'HR', value: 'HR' },
          { label: 'Marketing', value: 'Marketing' },
          { label: 'Finance', value: 'Finance' },
        ];

  const formik = useFormik({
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
      const payloadValues = {
        ...values,
        leaveBalance: Number(values.leaveBalance),
      };

      const onSuccess = () => {
        setShowForm(false);
        setSelectedEmployee(null);
        resetForm();
      };

      if (selectedEmployee) {
        const employeeId = selectedEmployee.id || selectedEmployee._id;
        dispatch(
          updateEmployeeRequest({
            id: employeeId,
            values: payloadValues,
            params: queryParams,
            onSuccess,
          })
        );
      } else {
        dispatch(
          createEmployeeRequest({
            values: payloadValues,
            params: queryParams,
            onSuccess,
          })
        );
      }
    },
  });

  const handleOpenAdd = () => {
    setSelectedEmployee(null);
    formik.resetForm();
    setShowForm(true);
  };

  const handleOpenEdit = (employee) => {
    setSelectedEmployee(employee);
    setShowForm(true);
  };

  const handleCloseForm = () => {
    setShowForm(false);
    setSelectedEmployee(null);
    formik.resetForm();
  };

  const handleSort = (field) => {
    if (sortBy === field) {
      setSortOrder((prev) => (prev === 'asc' ? 'desc' : 'asc'));
    } else {
      setSortBy(field);
      setSortOrder('asc');
    }
    setPage(1);
  };

  const handleSearchChange = (event) => {
    setSearch(event.target.value);
    setPage(1);
  };

  const handleDeleteEmployee = () => {
    dispatch(
      deleteEmployeeRequest({
        id: deleteId,
        params: queryParams,
        onSuccess: () => {
          setDeleteOpen(false);
          setDeleteId(null);
        },
      })
    );
  };

  const columns = [
    { field: 'employeeId', headerName: 'Emp ID', sortable: true, nowrap: true },
    { field: 'name', headerName: 'Name', sortable: true },
    { field: 'email', headerName: 'Email', sortable: true },
    { field: 'phone', headerName: 'Phone', nowrap: true },
    {
      field: 'role',
      headerName: 'Role',
      sortable: true,
      nowrap: true,
      render: (row) => (
        <Chip
          label={row.role === 'MANAGER' ? 'Manager' : 'Employee'}
          size="small"
          color={row.role === 'MANAGER' ? 'secondary' : 'default'}
          variant="outlined"
          sx={{ fontWeight: 600, fontSize: '0.72rem' }}
        />
      ),
    },
    { field: 'department', headerName: 'Department', sortable: true },
    { field: 'designation', headerName: 'Designation', sortable: true },
    { field: 'doj', headerName: 'DOJ', sortable: true, nowrap: true },
    { field: 'leaveBalance', headerName: 'Balance', sortable: true, nowrap: true },
    {
      field: 'status',
      headerName: 'Status',
      sortable: true,
      nowrap: true,
      render: (row) => <StatusBadge status={row.status} />,
    },
    {
      field: 'actions',
      headerName: 'Actions',
      nowrap: true,
      render: (row) => (
        <Stack direction="row" spacing={0.5}>
          <IconButton
            color="primary"
            size="small"
            onClick={() => handleOpenEdit(row)}
            aria-label="Edit employee"
          >
            <Edit fontSize="small" />
          </IconButton>

          <IconButton
            color="error"
            size="small"
            onClick={() => {
              setDeleteId(row.id || row._id);
              setDeleteOpen(true);
            }}
            aria-label="Delete employee"
          >
            <Delete fontSize="small" />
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
            <Typography variant="h5" fontWeight={700}>
              {selectedEmployee ? 'Edit Employee' : 'Add New Employee'}
            </Typography>
            <Typography variant="body2" color="text.secondary">
              {selectedEmployee
                ? 'Update employee details and save changes'
                : 'Fill in the employee details below'}
            </Typography>
          </Box>

          <Button
            variant="outlined"
            color="secondary"
            startIcon={<ArrowBack />}
            onClick={handleCloseForm}
          >
            Close
          </Button>
        </Box>

        <Paper sx={{ p: { xs: 2.5, md: 3.5 }, borderRadius: 3 }}>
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
                error={
                  formik.touched.employeeId && Boolean(formik.errors.employeeId)
                }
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
                error={formik.touched.name && Boolean(formik.errors.name)}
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
                error={formik.touched.email && Boolean(formik.errors.email)}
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
                error={formik.touched.phone && Boolean(formik.errors.phone)}
                helperText={formik.touched.phone && formik.errors.phone}
                required
              />

              <Select
                label="Role"
                name="role"
                value={formik.values.role}
                onChange={formik.handleChange}
                onBlur={formik.handleBlur}
                options={ROLE_OPTIONS}
                error={formik.touched.role && Boolean(formik.errors.role)}
                helperText={formik.touched.role && formik.errors.role}
                required
              />

              <Select
                label="Department"
                name="department"
                value={formik.values.department}
                onChange={formik.handleChange}
                onBlur={formik.handleBlur}
                options={departmentOptions}
                error={
                  formik.touched.department && Boolean(formik.errors.department)
                }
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
                error={
                  formik.touched.designation &&
                  Boolean(formik.errors.designation)
                }
                helperText={
                  formik.touched.designation && formik.errors.designation
                }
              />

              <DatePicker
                label="Date of Joining (DOJ)"
                name="doj"
                value={formik.values.doj}
                onChange={formik.handleChange}
                onBlur={formik.handleBlur}
                error={formik.touched.doj && Boolean(formik.errors.doj)}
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
                error={
                  formik.touched.leaveBalance &&
                  Boolean(formik.errors.leaveBalance)
                }
                helperText={
                  formik.touched.leaveBalance && formik.errors.leaveBalance
                }
              />

              <Select
                label="Status"
                name="status"
                value={formik.values.status}
                onChange={formik.handleChange}
                onBlur={formik.handleBlur}
                options={STATUS_OPTIONS}
                error={formik.touched.status && Boolean(formik.errors.status)}
                helperText={formik.touched.status && formik.errors.status}
              />
            </Box>

            <Divider sx={{ my: 3, borderColor: '#e2e8f0' }} />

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
          <Typography variant="h5" fontWeight={700}>
            Employees
          </Typography>
          <Typography variant="body2" color="text.secondary">
            Manage your organization&apos;s employees
          </Typography>
        </Box>

        <Button
          variant="contained"
          startIcon={<Add />}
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

      <Paper sx={{ p: 2.5, borderRadius: 3 }}>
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
          <Typography variant="h6" fontWeight={600}>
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

        <DataTable
          columns={columns}
          rows={employees}
          getRowId={(row) => row.id || row._id}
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
