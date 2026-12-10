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

import {fetchLeaveTypesRequest,createLeaveTypeRequest,updateLeaveTypeRequest,deleteLeaveTypeRequest,} from '../redux/leaveTypeSlice';

const INITIAL_FORM_VALUES = {
  name: '',
  maxDays: '',
  description: '',
  status: 'Active',
};

const STATUS_OPTIONS = [
  { label: 'Active', value: 'Active' },
  { label: 'Inactive', value: 'Inactive' },
];

const VALIDATION_SCHEMA = Yup.object({
  name: Yup.string().trim().required('Leave type name is required'),
  maxDays: Yup.number()
    .typeError('Enter a valid number')
    .integer('Enter a whole number')
    .min(1, 'At least 1 day is required')
    .required('Maximum days is required'),
  description: Yup.string().trim().required('Description is required'),
  status: Yup.string().required('Status is required'),
});

function LeaveTypes() {
  const dispatch = useDispatch();
  const { items: leaveTypes, loading, submitting, error } = useSelector(
    (state) => state.leaveTypes
  );

  const [search, setSearch] = useState('');
  const { page, setPage, resetPage, rowsPerPage, paginate } = usePagination(5);

  const {
    open: modalOpen,
    selectedItem: selectedLeaveType,
    openModal,
    closeModal,
  } = useModal();

  const [deleteOpen, setDeleteOpen] = useState(false);
  const [deleteId, setDeleteId] = useState(null);

  useEffect(() => {
    dispatch(fetchLeaveTypesRequest());
  }, [dispatch]);

  const formik = useFormik({
    enableReinitialize: true,
    initialValues: selectedLeaveType
      ? {
          name: selectedLeaveType.name || '',

          maxDays: selectedLeaveType.maxDays ?? '',

          description: selectedLeaveType.description || '',

          status: selectedLeaveType.status || 'Active',
        }
      : INITIAL_FORM_VALUES,
    validationSchema: VALIDATION_SCHEMA,
    onSubmit: (values, { resetForm }) => {
      
      const formattedValues = {
        name: values.name.trim(),
        maxDays: Number(values.maxDays),
        description: values.description.trim(),
        status: values.status,
      };

      const onSuccess = () => {
        closeModal();
        resetForm();
      };

      if (selectedLeaveType) {
        const leaveTypeId = selectedLeaveType.id || selectedLeaveType._id;
        dispatch(
          updateLeaveTypeRequest({
            id: leaveTypeId,
            values: formattedValues,
            onSuccess,
          })
        );
      } else {
        dispatch(createLeaveTypeRequest({ values: formattedValues, onSuccess }));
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

  const handleDeleteLeaveType = () => {
    dispatch(
      deleteLeaveTypeRequest({
        id: deleteId,
        onSuccess: () => {
          setDeleteOpen(false);
          setDeleteId(null);
        },
      })
    );
  };

  const filteredLeaveTypes = leaveTypes.filter((leaveType) => {
    const searchableText = [
      leaveType.name,
      leaveType.description,
      leaveType.status,
    ]
      .join(' ')
      .toLowerCase();

    return searchableText.includes(search.toLowerCase());
  });

  const paginatedLeaveTypes = paginate(filteredLeaveTypes);

  const columns = [
    { field: 'name', headerName: 'Leave Type' },
    {
      field: 'maxDays',
      headerName: 'Maximum Days',
      render: (row) => `${row.maxDays} Days`,
    },
    { field: 'description', headerName: 'Description' },
    {
      field: 'status',
      headerName: 'Status',
      render: (row) => <StatusBadge status={row.status} />,
    },
    {
      field: 'actions',
      headerName: 'Actions',
      render: (row) => {
        const leaveTypeId = row.id || row._id;

        return (
          <Stack direction="row" spacing={1}>
            <IconButton
              color="primary"
              onClick={() => openModal(row)}
              aria-label="Edit leave type"
            >
              <Edit />
            </IconButton>

            <IconButton
              color="error"
              onClick={() => {
                setDeleteId(leaveTypeId);
                setDeleteOpen(true);
              }}
              aria-label="Delete leave type"
            >
              <Delete />
            </IconButton>
          </Stack>
        );
      },
    },
  ];

  if (loading && leaveTypes.length === 0) {
    return <Loader message="Loading leave types..." />;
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
            Leave Types Management
          </Typography>
        </Box>

        <Button startIcon={<Add />} onClick={() => openModal(null)}>
          Add Leave Type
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
            placeholder="Search leave types..."
            fullWidth
          />
        </Box>

        <DataTable
          columns={columns}
          rows={paginatedLeaveTypes}
          getRowId={(row) => row.id || row._id}
          emptyMessage="No leave types found"
          loading={loading}
        />

        {filteredLeaveTypes.length > 0 && (
          <Box sx={{ mt: 2, display: 'flex', justifyContent: 'flex-end' }}>
            <Pagination
              count={filteredLeaveTypes.length}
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
        title={selectedLeaveType ? 'Edit Leave Type' : 'Add Leave Type'}
      >
        <Box component="form" onSubmit={formik.handleSubmit}>
          <Stack spacing={2}>
            <Input
              label="Leave Type"
              name="name"
              placeholder="e.g., Casual, Sick, Earned, Maternity"
              value={formik.values.name}
              onChange={formik.handleChange}
              onBlur={formik.handleBlur}
              error={formik.touched.name && Boolean(formik.errors.name)}
              helperText={formik.touched.name && formik.errors.name}
              required
            />

            <Input
              label="Maximum Days"
              name="maxDays"
              type="number"
              value={formik.values.maxDays}
              onChange={formik.handleChange}
              onBlur={formik.handleBlur}
              error={formik.touched.maxDays && Boolean(formik.errors.maxDays)}
              helperText={formik.touched.maxDays && formik.errors.maxDays}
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
              options={STATUS_OPTIONS}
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
                {selectedLeaveType ? 'Update' : 'Save'}
              </Button>
            </Box>
          </Stack>
        </Box>
      </Modal>

      <ConfirmDialog
        open={deleteOpen}
        onClose={() => setDeleteOpen(false)}
        onConfirm={handleDeleteLeaveType}
        title="Delete Leave Type"
        message="Are you sure you want to delete this leave type?"
        confirmText="Delete"
        cancelText="Cancel"
        loading={submitting}
      />
    </Box>
  );
}

export default LeaveTypes;
