import { createSlice } from '@reduxjs/toolkit';

const initialState = {
  items: [],
  history: [],
  loading: false,
  submitting: false,
  error: null,
};

const leaveRequestSlice = createSlice({
  name: 'leaveRequests',
  initialState,

  reducers: {
    fetchLeaveRequestsRequest: (state) => {
      state.loading = true;
      state.error = null;
    },
    fetchLeaveRequestsSuccess: (state, action) => {
      state.loading = false;
      state.items = action.payload || [];
    },
    fetchLeaveRequestsFailure: (state, action) => {
      state.loading = false;
      state.error = action.payload;
    },

    fetchLeaveHistoryRequest: (state) => {
      state.loading = true;
      state.error = null;
    },
    fetchLeaveHistorySuccess: (state, action) => {
      state.loading = false;
      state.history = action.payload || [];
    },
    fetchLeaveHistoryFailure: (state, action) => {
      state.loading = false;
      state.error = action.payload;
    },

    createLeaveRequest: (state) => {
      state.submitting = true;
      state.error = null;
    },
    createLeaveRequestSuccess: (state) => {
      state.submitting = false;
    },
    createLeaveRequestFailure: (state, action) => {
      state.submitting = false;
      state.error = action.payload;
    },

    updateLeaveRequest: (state) => {
      state.submitting = true;
      state.error = null;
    },
    updateLeaveRequestSuccess: (state) => {
      state.submitting = false;
    },
    updateLeaveRequestFailure: (state, action) => {
      state.submitting = false;
      state.error = action.payload;
    },

    cancelLeaveRequest: (state) => {
      state.submitting = true;
      state.error = null;
    },
    cancelLeaveRequestSuccess: (state) => {
      state.submitting = false;
    },
    cancelLeaveRequestFailure: (state, action) => {
      state.submitting = false;
      state.error = action.payload;
    },

    reviewLeaveRequest: (state) => {
      state.submitting = true;
      state.error = null;
    },
    reviewLeaveRequestSuccess: (state) => {
      state.submitting = false;
    },
    reviewLeaveRequestFailure: (state, action) => {
      state.submitting = false;
      state.error = action.payload;
    },
  },
});

export const {
  fetchLeaveRequestsRequest,
  fetchLeaveRequestsSuccess,
  fetchLeaveRequestsFailure,
  fetchLeaveHistoryRequest,
  fetchLeaveHistorySuccess,
  fetchLeaveHistoryFailure,
  createLeaveRequest,
  createLeaveRequestSuccess,
  createLeaveRequestFailure,
  updateLeaveRequest,
  updateLeaveRequestSuccess,
  updateLeaveRequestFailure,
  cancelLeaveRequest,
  cancelLeaveRequestSuccess,
  cancelLeaveRequestFailure,
  reviewLeaveRequest,
  reviewLeaveRequestSuccess,
  reviewLeaveRequestFailure,
} = leaveRequestSlice.actions;

export default leaveRequestSlice.reducer;
