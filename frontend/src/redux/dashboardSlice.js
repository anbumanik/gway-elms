import { createSlice } from '@reduxjs/toolkit';

const initialState = {
  statistics: {
    totalEmployees: 0,
    totalLeaveRequests: 0,
    pendingRequests: 0,
    approvedLeaves: 0,
    rejectedLeaves: 0,
    employeesOnLeaveToday: 0,
  },
  recentRequests: [],
  loading: false,
  error: null,
};

const dashboardSlice = createSlice({
  name: 'dashboard',
  initialState,

  reducers: {
    fetchDashboardRequest: (state) => {
      state.loading = true;
      state.error = null;
    },
    fetchDashboardSuccess: (state, action) => {
      state.loading = false;
      state.statistics = action.payload.statistics || initialState.statistics;
      state.recentRequests = action.payload.recentRequests || [];
    },
    fetchDashboardFailure: (state, action) => {
      state.loading = false;
      state.error = action.payload;
    },
  },
});

export const {
  fetchDashboardRequest,
  fetchDashboardSuccess,
  fetchDashboardFailure,
} = dashboardSlice.actions;

export default dashboardSlice.reducer;
