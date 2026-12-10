import { createSlice, PayloadAction } from '@reduxjs/toolkit';
import type {
  LeaveRequest,
  LeaveRequestFormValues,
  ReviewLeaveRequestValues,
} from '../types';

export interface LeaveRequestState {
  items: LeaveRequest[];
  history: LeaveRequest[];
  loading: boolean;
  submitting: boolean;
  error: string | null;
}

export interface CreateLeaveRequestPayload {
  values: LeaveRequestFormValues;
  onSuccess?: () => void;
}

export interface UpdateLeaveRequestPayload {
  id: string;
  values: Partial<LeaveRequestFormValues>;
  onSuccess?: () => void;
}

export interface CancelLeaveRequestPayload {
  id: string;
  onSuccess?: () => void;
}

export interface ReviewLeaveRequestPayload {
  id: string;
  values: ReviewLeaveRequestValues;
  onSuccess?: () => void;
}

const initialState: LeaveRequestState = {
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
    fetchLeaveRequestsSuccess: (
      state,
      action: PayloadAction<LeaveRequest[]>,
    ) => {
      state.loading = false;
      state.items = action.payload || [];
    },
    fetchLeaveRequestsFailure: (state, action: PayloadAction<string>) => {
      state.loading = false;
      state.error = action.payload;
    },

    fetchLeaveHistoryRequest: (state) => {
      state.loading = true;
      state.error = null;
    },
    fetchLeaveHistorySuccess: (
      state,
      action: PayloadAction<LeaveRequest[]>,
    ) => {
      state.loading = false;
      state.history = action.payload || [];
    },
    fetchLeaveHistoryFailure: (state, action: PayloadAction<string>) => {
      state.loading = false;
      state.error = action.payload;
    },

    createLeaveRequest: (
      state,
      _action: PayloadAction<CreateLeaveRequestPayload>,
    ) => {
      state.submitting = true;
      state.error = null;
    },
    createLeaveRequestSuccess: (state) => {
      state.submitting = false;
    },
    createLeaveRequestFailure: (state, action: PayloadAction<string>) => {
      state.submitting = false;
      state.error = action.payload;
    },

    updateLeaveRequest: (
      state,
      _action: PayloadAction<UpdateLeaveRequestPayload>,
    ) => {
      state.submitting = true;
      state.error = null;
    },
    updateLeaveRequestSuccess: (state) => {
      state.submitting = false;
    },
    updateLeaveRequestFailure: (state, action: PayloadAction<string>) => {
      state.submitting = false;
      state.error = action.payload;
    },

    cancelLeaveRequest: (
      state,
      _action: PayloadAction<CancelLeaveRequestPayload>,
    ) => {
      state.submitting = true;
      state.error = null;
    },
    cancelLeaveRequestSuccess: (state) => {
      state.submitting = false;
    },
    cancelLeaveRequestFailure: (state, action: PayloadAction<string>) => {
      state.submitting = false;
      state.error = action.payload;
    },

    reviewLeaveRequest: (
      state,
      _action: PayloadAction<ReviewLeaveRequestPayload>,
    ) => {
      state.submitting = true;
      state.error = null;
    },
    reviewLeaveRequestSuccess: (state) => {
      state.submitting = false;
    },
    reviewLeaveRequestFailure: (state, action: PayloadAction<string>) => {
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
