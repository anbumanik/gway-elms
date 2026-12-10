import { createSlice } from '@reduxjs/toolkit';

const initialState = {
  items: [],
  total: 0,
  page: 1,
  limit: 5,
  totalPages: 1,
  loading: false,
  submitting: false,
  error: null,
};

const employeeSlice = createSlice({
  name: 'employees',
  initialState,

  reducers: {
    fetchEmployeesRequest: (state) => {
      state.loading = true;
      state.error = null;
    },
    fetchEmployeesSuccess: (state, action) => {
      state.loading = false;
      state.items = action.payload.data || [];
      state.total = action.payload.total || 0;
      state.page = action.payload.page || 1;
      state.limit = action.payload.limit || 5;
      state.totalPages = action.payload.totalPages || 1;
    },
    fetchEmployeesFailure: (state, action) => {
      state.loading = false;
      state.error = action.payload;
    },

    createEmployeeRequest: (state) => {
      state.submitting = true;
      state.error = null;
    },
    createEmployeeSuccess: (state) => {
      state.submitting = false;
    },
    createEmployeeFailure: (state, action) => {
      state.submitting = false;
      state.error = action.payload;
    },

    updateEmployeeRequest: (state) => {
      state.submitting = true;
      state.error = null;
    },
    updateEmployeeSuccess: (state) => {
      state.submitting = false;
    },
    updateEmployeeFailure: (state, action) => {
      state.submitting = false;
      state.error = action.payload;
    },

    deleteEmployeeRequest: (state) => {
      state.submitting = true;
      state.error = null;
    },
    deleteEmployeeSuccess: (state) => {
      state.submitting = false;
    },
    deleteEmployeeFailure: (state, action) => {
      state.submitting = false;
      state.error = action.payload;
    },
  },
});

export const {
  fetchEmployeesRequest,
  fetchEmployeesSuccess,
  fetchEmployeesFailure,
  createEmployeeRequest,
  createEmployeeSuccess,
  createEmployeeFailure,
  updateEmployeeRequest,
  updateEmployeeSuccess,
  updateEmployeeFailure,
  deleteEmployeeRequest,
  deleteEmployeeSuccess,
  deleteEmployeeFailure,
} = employeeSlice.actions;

export default employeeSlice.reducer;
