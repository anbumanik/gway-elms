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
import { useAppDispatch, useAppSelector } from '../redux/hooks';
import {
  createLeaveTypeRequest,
  deleteLeaveTypeRequest,
  fetchLeaveTypesRequest,
  updateLeaveTypeRequest,
} from '../redux/leaveTypeSlice';
import { BLUE_PALETTE } from '../theme';
import type {
  ActiveStatus,
  LeaveType,
  LeaveTypeFormValues,
  SelectOption,
} from '../types';

interface LeaveTypeLocalFormValues {
  name: string;
  maxDays: string | number;
  description: string;
  status: ActiveStatus;
}

const INITIAL_FORM_VALUES: LeaveTypeLocalFormValues = {
  name: '',
  maxDays: '',
  description: '',
  status: 'Active',
};

const STATUS_OPTIONS: SelectOption[] = [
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
  const theme = useTheme();
  const isDark = theme.palette.mode === 'dark';

  const dispatch = useAppDispatch();
  const { items: leaveTypes, loading, submitting, error } = useAppSelector(
    (state) => state.leaveTypes,
  );

  const [search, setSearch] = useState('');
  const { page, setPage, resetPage, rowsPerPage, paginate } = usePagination(5);

  const {
    open: modalOpen,
    selectedItem: selectedLeaveType,
    openModal,
    closeModal,
  } = useModal<LeaveType>();

  const [deleteOpen, setDeleteOpen] = useState(false);
  const [deleteId, setDeleteId] = useState<string | null>(null);

  useEffect(() => {
    dispatch(fetchLeaveTypesRequest());
  }, [dispatch]);

  const formik = useFormik<LeaveTypeLocalFormValues>({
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
      const formattedValues: LeaveTypeFormValues = {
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
        const leaveTypeId = String(
          selectedLeaveType.id || selectedLeaveType._id || '',
        );
        dispatch(
          updateLeaveTypeRequest({
            id: leaveTypeId,
            values: formattedValues,
            onSuccess,
          }),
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

  const handleSearchChange = (event: ChangeEvent<HTMLInputElement>) => {
    setSearch(event.target.value);
    resetPage();
  };

  const handleDeleteLeaveType = () => {
    if (!deleteId) return;
    dispatch(
      deleteLeaveTypeRequest({
        id: deleteId,
        onSuccess: () => {
          setDeleteOpen(false);
          setDeleteId(null);
        },
      }),
    );
  };

  const filteredLeaveTypes = leaveTypes.filter((leaveType) =>
    (leaveType.name || '').toLowerCase().includes(search.toLowerCase()),
  );

  const paginatedLeaveTypes = paginate(filteredLeaveTypes);

  const columns: Column<LeaveType>[] = [
    { field: 'name', headerName: 'Leave Type', nowrap: true },
    {
      field: 'maxDays',
      headerName: 'Maximum Days',
      align: 'center',
      nowrap: true,
      render: (row) => `${row.maxDays} Days`,
    },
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
      render: (row) => {
        const leaveTypeId = String(row.id || row._id || '');

        return (
          <Stack direction="row" spacing={1} sx={{ justifyContent: 'center' }}>
            <IconButton
              onClick={() => openModal(row)}
              aria-label="Edit leave type"
              sx={{
                color: isDark ? BLUE_PALETTE[300] : BLUE_PALETTE[600],
                '&:hover': { bgcolor: isDark ? BLUE_PALETTE[800] : BLUE_PALETTE[50] },
              }}
            >
              <EditOutlined />
            </IconButton>

            <IconButton
              onClick={() => {
                setDeleteId(leaveTypeId);
                setDeleteOpen(true);
              }}
              aria-label="Delete leave type"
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
          <Typography
            variant="h5"
            sx={{ fontWeight: 700, color: 'text.primary' }}
          >
            Leave Types Management
          </Typography>
        </Box>

        <Button startIcon={<AddRounded />} onClick={() => openModal(null)}>
          Add Leave Type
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
            placeholder="Search by leave type..."
            fullWidth
          />
        </Box>

        <DataTable<LeaveType>
          columns={columns}
          rows={paginatedLeaveTypes}
          getRowId={(row) => String(row.id || row._id || '')}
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
              error={Boolean(formik.touched.name && formik.errors.name)}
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
              error={Boolean(formik.touched.maxDays && formik.errors.maxDays)}
              helperText={formik.touched.maxDays && formik.errors.maxDays}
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
                color="secondary"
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
