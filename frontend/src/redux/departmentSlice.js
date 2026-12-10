import { createSlice } from '@reduxjs/toolkit';

const initialState = {
  items: [],
  loading: false,
  submitting: false,
  error: null,
};

const departmentSlice = createSlice({
  name: 'departments',
  initialState,

  reducers: {
    fetchDepartmentsRequest: (state) => {
      state.loading = true;
      state.error = null;
    },
    fetchDepartmentsSuccess: (state, action) => {
      state.loading = false;
      state.items = action.payload || [];
    },
    fetchDepartmentsFailure: (state, action) => {
      state.loading = false;
      state.error = action.payload;
    },

    createDepartmentRequest: (state) => {
      state.submitting = true;
      state.error = null;
    },
    createDepartmentSuccess: (state) => {
      state.submitting = false;
    },
    createDepartmentFailure: (state, action) => {
      state.submitting = false;
      state.error = action.payload;
    },

    updateDepartmentRequest: (state) => {
      state.submitting = true;
      state.error = null;
    },
    updateDepartmentSuccess: (state) => {
      state.submitting = false;
    },
    updateDepartmentFailure: (state, action) => {
      state.submitting = false;
      state.error = action.payload;
    },

    deleteDepartmentRequest: (state) => {
      state.submitting = true;
      state.error = null;
    },
    deleteDepartmentSuccess: (state) => {
      state.submitting = false;
    },
    deleteDepartmentFailure: (state, action) => {
      state.submitting = false;
      state.error = action.payload;
    },
  },
});

export const {
  fetchDepartmentsRequest,
  fetchDepartmentsSuccess,
  fetchDepartmentsFailure,
  createDepartmentRequest,
  createDepartmentSuccess,
  createDepartmentFailure,
  updateDepartmentRequest,
  updateDepartmentSuccess,
  updateDepartmentFailure,
  deleteDepartmentRequest,
  deleteDepartmentSuccess,
  deleteDepartmentFailure,
} = departmentSlice.actions;

export default departmentSlice.reducer;
