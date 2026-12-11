import {
  AddRounded,
  DeleteOutlineRounded,
  EditOutlined,
} from '@mui/icons-material';
import {
  Box,
  IconButton,
  Paper,
  Stack,
  Typography,
  useTheme,
} from '@mui/material';
import { useFormik } from 'formik';
import { ChangeEvent, useEffect, useState } from 'react';
import * as Yup from 'yup';

import Button from '../components/common/Button';
import ConfirmDialog from '../components/common/ConfirmDialog';
import DataTable, { Column } from '../components/common/DataTable';
import Input from '../components/common/Input';
import Loader from '../components/common/Loader';
import Modal from '../components/common/Modal';
import Pagination from '../components/common/Pagination';
import SearchBox from '../components/common/SearchBox';
import Select from '../components/common/Select';
import StatusBadge from '../components/ui/StatusBadge';
import useModal from '../hooks/useModal';
import usePagination from '../hooks/usePagination';
import {
  createDepartmentRequest,
  deleteDepartmentRequest,
  fetchDepartmentsRequest,
  updateDepartmentRequest,
} from '../redux/departmentSlice';
import { useAppDispatch, useAppSelector } from '../redux/hooks';
import { BLUE_PALETTE } from '../theme';
import type {
  Department,
  DepartmentFormValues,
  SelectOption,
} from '../types';

const INITIAL_FORM_VALUES: DepartmentFormValues = {
  name: '',
  description: '',
  status: 'Active',
};

const validationSchema = Yup.object({
  name: Yup.string().trim().required('Department name is required'),
  description: Yup.string().trim().required('Description is required'),
  status: Yup.string().required('Status is required'),
});

const statusOptions: SelectOption[] = [
  { label: 'Active', value: 'Active' },
  { label: 'Inactive', value: 'Inactive' },
];

const Departments = () => {
  const theme = useTheme();
  const isDark = theme.palette.mode === 'dark';

  const dispatch = useAppDispatch();
  const { items: departments, loading, submitting, error } = useAppSelector(
    (state) => state.departments,
  );

  const [search, setSearch] = useState('');
  const { page, setPage, resetPage, rowsPerPage, paginate } = usePagination(5);

  const {
    open: modalOpen,
    selectedItem: selectedDepartment,
    openModal,
    closeModal,
  } = useModal<Department>();

  const [deleteOpen, setDeleteOpen] = useState(false);
  const [deleteId, setDeleteId] = useState<string | null>(null);

  useEffect(() => {
    dispatch(fetchDepartmentsRequest());
  }, [dispatch]);

  const formik = useFormik<DepartmentFormValues>({
    enableReinitialize: true,
    initialValues: selectedDepartment
      ? {
          name: selectedDepartment.name || '',
          description: selectedDepartment.description || '',
          status: selectedDepartment.status || 'Active',
        }
      : INITIAL_FORM_VALUES,
    validationSchema,
    onSubmit: (values, { resetForm }) => {
      const onSuccess = () => {
        closeModal();
        resetForm();
      };

      if (selectedDepartment) {
        const departmentId = String(
          selectedDepartment.id || selectedDepartment._id || '',
        );
        dispatch(
          updateDepartmentRequest({ id: departmentId, values, onSuccess }),
        );
      } else {
        dispatch(createDepartmentRequest({ values, onSuccess }));
      }
    },
  });

  const handleCloseModal = () => {
    closeModal();
    formik.resetForm();
  };

  const handleSearchChange = (event: ChangeEvent<HTMLInputElement>) => {
    setSearch(event.target.value);
    resetPage();
  };

  const handleDeleteDepartment = () => {
    if (!deleteId) return;
    dispatch(
      deleteDepartmentRequest({
        id: deleteId,
        onSuccess: () => {
          setDeleteOpen(false);
          setDeleteId(null);
        },
      }),
    );
  };

  const filteredDepartments = departments.filter((department) =>
    (department.name || '').toLowerCase().includes(search.toLowerCase()),
  );

  const paginatedDepartments = paginate(filteredDepartments);

  const columns: Column<Department>[] = [
    { field: 'departmentCode', headerName: 'Department ID', nowrap: true },
    { field: 'name', headerName: 'Department Name', nowrap: true },
    { field: 'description', headerName: 'Description', maxWidth: 320 },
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
      render: (row) => (
        <Stack direction="row" spacing={1} sx={{ justifyContent: 'center' }}>
          <IconButton
            onClick={() => openModal(row)}
            aria-label="Edit department"
            sx={{
              color: isDark ? BLUE_PALETTE[300] : BLUE_PALETTE[600],
              '&:hover': { bgcolor: isDark ? BLUE_PALETTE[800] : BLUE_PALETTE[50] },
            }}
          >
            <EditOutlined />
          </IconButton>

          <IconButton
            onClick={() => {
              setDeleteId(String(row.id || row._id || ''));
              setDeleteOpen(true);
            }}
            aria-label="Delete department"
            sx={{
              color: isDark ? '#F87171' : '#DC2626',
              '&:hover': {
                bgcolor: isDark ? 'rgba(220, 38, 38, 0.16)' : '#FEF2F2',
              },
            }}
          >
            <DeleteOutlineRounded />
          </IconButton>
        </Stack>
      ),
    },
  ];

  if (loading && departments.length === 0) {
    return <Loader message="Loading departments..." />;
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
            Department Management
          </Typography>
        </Box>

        <Button startIcon={<AddRounded />} onClick={() => openModal(null)}>
          Add Department
        </Button>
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
        <Box sx={{ mb: 2, maxWidth: 350 }}>
          <SearchBox
            value={search}
            onChange={handleSearchChange}
            placeholder="Search by department name..."
            fullWidth
          />
        </Box>

        <DataTable<Department>
          columns={columns}
          rows={paginatedDepartments}
          getRowId={(row) => String(row.id || row._id || '')}
          emptyMessage="No departments found"
          loading={loading}
        />

        {filteredDepartments.length > 0 && (
          <Box sx={{ mt: 2, display: 'flex', justifyContent: 'flex-end' }}>
            <Pagination
              count={filteredDepartments.length}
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
        title={selectedDepartment ? 'Edit Department' : 'Add Department'}
      >
        <Box component="form" onSubmit={formik.handleSubmit}>
          <Stack spacing={2}>
            <Input
              label="Department Name"
              name="name"
              value={formik.values.name}
              onChange={formik.handleChange}
              onBlur={formik.handleBlur}
              error={Boolean(formik.touched.name && formik.errors.name)}
              helperText={formik.touched.name && formik.errors.name}
              required
            />

            <Input
              label="Description"
              name="description"
              value={formik.values.description}
              onChange={formik.handleChange}
              onBlur={formik.handleBlur}
              error={Boolean(
                formik.touched.description && formik.errors.description,
              )}
              helperText={
                formik.touched.description && formik.errors.description
              }
              required
            />

            <Select
              label="Status"
              name="status"
              value={formik.values.status}
              onChange={(event) =>
                formik.setFieldValue('status', event.target.value)
              }
              options={statusOptions}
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
                {selectedDepartment ? 'Update' : 'Save'}
              </Button>
            </Box>
          </Stack>
        </Box>
      </Modal>

      <ConfirmDialog
        open={deleteOpen}
        onClose={() => setDeleteOpen(false)}
        onConfirm={handleDeleteDepartment}
        title="Delete Department"
        message="Are you sure you want to delete this department?"
        confirmText="Delete"
        cancelText="Cancel"
        loading={submitting}
      />
    </Box>
  );
};

export default Departments;
