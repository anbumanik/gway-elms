import { createSlice, PayloadAction } from '@reduxjs/toolkit';
import type {
  DashboardData,
  DashboardStatistics,
  LeaveRequest,
} from '../types';

export interface DashboardState {
  statistics: DashboardStatistics;
  recentRequests: LeaveRequest[];
  loading: boolean;
  error: string | null;
}

const initialState: DashboardState = {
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
    fetchDashboardSuccess: (state, action: PayloadAction<DashboardData>) => {
      state.loading = false;
      state.statistics = action.payload.statistics || initialState.statistics;
      state.recentRequests = action.payload.recentRequests || [];
    },
    fetchDashboardFailure: (state, action: PayloadAction<string>) => {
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
