import { createSlice } from '@reduxjs/toolkit';

const initialState = {
  items: [],
  loading: false,
  submitting: false,
  error: null,
};

const leaveTypeSlice = createSlice({
  name: 'leaveTypes',
  initialState,

  reducers: {
    fetchLeaveTypesRequest: (state) => {
      state.loading = true;
      state.error = null;
    },
    fetchLeaveTypesSuccess: (state, action) => {
      state.loading = false;
      state.items = action.payload || [];
    },
    fetchLeaveTypesFailure: (state, action) => {
      state.loading = false;
      state.error = action.payload;
    },

    createLeaveTypeRequest: (state) => {
      state.submitting = true;
      state.error = null;
    },
    createLeaveTypeSuccess: (state) => {
      state.submitting = false;
    },
    createLeaveTypeFailure: (state, action) => {
      state.submitting = false;
      state.error = action.payload;
    },

    updateLeaveTypeRequest: (state) => {
      state.submitting = true;
      state.error = null;
    },
    updateLeaveTypeSuccess: (state) => {
      state.submitting = false;
    },
    updateLeaveTypeFailure: (state, action) => {
      state.submitting = false;
      state.error = action.payload;
    },

    deleteLeaveTypeRequest: (state) => {
      state.submitting = true;
      state.error = null;
    },
    deleteLeaveTypeSuccess: (state) => {
      state.submitting = false;
    },
    deleteLeaveTypeFailure: (state, action) => {
      state.submitting = false;
      state.error = action.payload;
    },
  },
});

export const {
  fetchLeaveTypesRequest,
  fetchLeaveTypesSuccess,
  fetchLeaveTypesFailure,
  createLeaveTypeRequest,
  createLeaveTypeSuccess,
  createLeaveTypeFailure,
  updateLeaveTypeRequest,
  updateLeaveTypeSuccess,
  updateLeaveTypeFailure,
  deleteLeaveTypeRequest,
  deleteLeaveTypeSuccess,
  deleteLeaveTypeFailure,
} = leaveTypeSlice.actions;

export default leaveTypeSlice.reducer;
