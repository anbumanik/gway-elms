import { useEffect, useState } from 'react';
import { useDispatch, useSelector } from 'react-redux';
import { useFormik } from 'formik';
import * as Yup from 'yup';

import {Box,Typography,Paper,Stack,IconButton,} from '@mui/material';
import { Add, Edit, Delete } from '@mui/icons-material';

import Button from '../components/common/Button';
import Input from '../components/common/Input';
import Select from '../components/common/Select';
import Modal from '../components/common/Modal';
import Loader from '../components/common/Loader';
import SearchBox from '../components/common/SearchBox';
import DataTable from '../components/common/DataTable';
import Pagination from '../components/common/Pagination';
import ConfirmDialog from '../components/common/ConfirmDialog';
import StatusBadge from '../components/ui/StatusBadge';

import useModal from '../hooks/useModal';
import usePagination from '../hooks/usePagination';

import {fetchDepartmentsRequest,createDepartmentRequest,updateDepartmentRequest,deleteDepartmentRequest,} from '../redux/departmentSlice';

const INITIAL_FORM_VALUES = {
  name: '',
  description: '',
  status: 'Active',
};

const validationSchema = Yup.object({
  name: Yup.string().trim().required('Department name is required'),
  description: Yup.string().trim().required('Description is required'),
  status: Yup.string().required('Status is required'),
});

const statusOptions = [
  { label: 'Active', value: 'Active' },
  { label: 'Inactive', value: 'Inactive' },
];

const Departments = () => {
  const dispatch = useDispatch();
  const { items: departments, loading, submitting, error } = useSelector(
    (state) => state.departments
  );

  const [search, setSearch] = useState('');
  const { page, setPage, resetPage, rowsPerPage, paginate } = usePagination(5);

  const {
    open: modalOpen,
    selectedItem: selectedDepartment,
    openModal,
    closeModal,
  } = useModal();

  const [deleteOpen, setDeleteOpen] = useState(false);
  const [deleteId, setDeleteId] = useState(null);

  useEffect(() => {
    dispatch(fetchDepartmentsRequest());
  }, [dispatch]);

  const formik = useFormik({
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
        const departmentId = selectedDepartment.id || selectedDepartment._id;
        dispatch(updateDepartmentRequest({ id: departmentId, values, onSuccess }));
      } else {
        dispatch(createDepartmentRequest({ values, onSuccess }));
      }
    },
  });

  const handleCloseModal = () => {
    closeModal();
    formik.resetForm();
  };

  const handleSearchChange = (event) => {
    setSearch(event.target.value);
    resetPage();
  };

  const handleDeleteDepartment = () => {
    dispatch(
      deleteDepartmentRequest({
        id: deleteId,
        onSuccess: () => {
          setDeleteOpen(false);
          setDeleteId(null);
        },
      })
    );
  };

  const filteredDepartments = departments.filter((department) => {
    const searchableText = [
      department.departmentCode,
      department.name,
      department.description,
      department.status,
    ]
      .join(' ')
      .toLowerCase();

    return searchableText.includes(search.toLowerCase());
  });

  const paginatedDepartments = paginate(filteredDepartments);

  const columns = [
    { field: 'departmentCode', headerName: 'Department ID' },
    { field: 'name', headerName: 'Department Name' },
    { field: 'description', headerName: 'Description' },
    {
      field: 'status',
      headerName: 'Status',
      render: (row) => <StatusBadge status={row.status} />,
    },
    {
      field: 'actions',
      headerName: 'Actions',
      render: (row) => (
        <Stack direction="row" spacing={1}>
          <IconButton
            color="primary"
            onClick={() => openModal(row)}
            aria-label="Edit department"
          >
            <Edit />
          </IconButton>

          <IconButton
            color="error"
            onClick={() => {
              setDeleteId(row.id || row._id);
              setDeleteOpen(true);
            }}
            aria-label="Delete department"
          >
            <Delete />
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
          <Typography variant="h5" fontWeight={700}>
            Department Management
          </Typography>
        </Box>

        <Button startIcon={<Add />} onClick={() => openModal(null)}>
          Add Department
        </Button>
      </Box>

      {error && (
        <Typography color="error" sx={{ mb: 2 }}>
          {error}
        </Typography>
      )}

      <Paper sx={{ p: 2, borderRadius: 3 }}>
        <Box sx={{ mb: 2, maxWidth: 350 }}>
          <SearchBox
            value={search}
            onChange={handleSearchChange}
            placeholder="Search departments..."
            fullWidth
          />
        </Box>

        <DataTable
          columns={columns}
          rows={paginatedDepartments}
          getRowId={(row) => row.id || row._id}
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
              error={formik.touched.name && Boolean(formik.errors.name)}
              helperText={formik.touched.name && formik.errors.name}
              required
            />

            <Input
              label="Description"
              name="description"
              value={formik.values.description}
              onChange={formik.handleChange}
              onBlur={formik.handleBlur}
              error={
                formik.touched.description && Boolean(formik.errors.description)
              }
              helperText={
                formik.touched.description && formik.errors.description
              }
              required
            />

            <Select
              label="Status"
              name="status"
              value={formik.values.status}
              onChange={formik.handleChange}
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
                color="inherit"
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
