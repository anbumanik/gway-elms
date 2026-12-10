import { createSlice, PayloadAction } from '@reduxjs/toolkit';
import type { LeaveType, LeaveTypeFormValues } from '../types';

export interface LeaveTypeState {
  items: LeaveType[];
  loading: boolean;
  submitting: boolean;
  error: string | null;
}

export interface CreateLeaveTypePayload {
  values: LeaveTypeFormValues;
  onSuccess?: () => void;
}

export interface UpdateLeaveTypePayload {
  id: string;
  values: Partial<LeaveTypeFormValues>;
  onSuccess?: () => void;
}

export interface DeleteLeaveTypePayload {
  id: string;
  onSuccess?: () => void;
}

const initialState: LeaveTypeState = {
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
    fetchLeaveTypesSuccess: (state, action: PayloadAction<LeaveType[]>) => {
      state.loading = false;
      state.items = action.payload || [];
    },
    fetchLeaveTypesFailure: (state, action: PayloadAction<string>) => {
      state.loading = false;
      state.error = action.payload;
    },

    createLeaveTypeRequest: (
      state,
      _action: PayloadAction<CreateLeaveTypePayload>,
    ) => {
      state.submitting = true;
      state.error = null;
    },
    createLeaveTypeSuccess: (state) => {
      state.submitting = false;
    },
    createLeaveTypeFailure: (state, action: PayloadAction<string>) => {
      state.submitting = false;
      state.error = action.payload;
    },

    updateLeaveTypeRequest: (
      state,
      _action: PayloadAction<UpdateLeaveTypePayload>,
    ) => {
      state.submitting = true;
      state.error = null;
    },
    updateLeaveTypeSuccess: (state) => {
      state.submitting = false;
    },
    updateLeaveTypeFailure: (state, action: PayloadAction<string>) => {
      state.submitting = false;
      state.error = action.payload;
    },

    deleteLeaveTypeRequest: (
      state,
      _action: PayloadAction<DeleteLeaveTypePayload>,
    ) => {
      state.submitting = true;
      state.error = null;
    },
    deleteLeaveTypeSuccess: (state) => {
      state.submitting = false;
    },
    deleteLeaveTypeFailure: (state, action: PayloadAction<string>) => {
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
