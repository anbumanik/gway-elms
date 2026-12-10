import { createSlice, PayloadAction } from '@reduxjs/toolkit';
import type { Department, DepartmentFormValues } from '../types';

export interface DepartmentState {
  items: Department[];
  loading: boolean;
  submitting: boolean;
  error: string | null;
}

export interface CreateDepartmentPayload {
  values: DepartmentFormValues;
  onSuccess?: () => void;
}

export interface UpdateDepartmentPayload {
  id: string;
  values: Partial<DepartmentFormValues>;
  onSuccess?: () => void;
}

export interface DeleteDepartmentPayload {
  id: string;
  onSuccess?: () => void;
}

const initialState: DepartmentState = {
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
    fetchDepartmentsSuccess: (state, action: PayloadAction<Department[]>) => {
      state.loading = false;
      state.items = action.payload || [];
    },
    fetchDepartmentsFailure: (state, action: PayloadAction<string>) => {
      state.loading = false;
      state.error = action.payload;
    },

    createDepartmentRequest: (
      state,
      _action: PayloadAction<CreateDepartmentPayload>,
    ) => {
      state.submitting = true;
      state.error = null;
    },
    createDepartmentSuccess: (state) => {
      state.submitting = false;
    },
    createDepartmentFailure: (state, action: PayloadAction<string>) => {
      state.submitting = false;
      state.error = action.payload;
    },

    updateDepartmentRequest: (
      state,
      _action: PayloadAction<UpdateDepartmentPayload>,
    ) => {
      state.submitting = true;
      state.error = null;
    },
    updateDepartmentSuccess: (state) => {
      state.submitting = false;
    },
    updateDepartmentFailure: (state, action: PayloadAction<string>) => {
      state.submitting = false;
      state.error = action.payload;
    },

    deleteDepartmentRequest: (
      state,
      _action: PayloadAction<DeleteDepartmentPayload>,
    ) => {
      state.submitting = true;
      state.error = null;
    },
    deleteDepartmentSuccess: (state) => {
      state.submitting = false;
    },
    deleteDepartmentFailure: (state, action: PayloadAction<string>) => {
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
