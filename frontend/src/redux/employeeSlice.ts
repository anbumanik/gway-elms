import { createSlice, PayloadAction } from '@reduxjs/toolkit';
import type {
  Employee,
  EmployeeFormValues,
  EmployeeQueryParams,
  PaginatedEmployeesResponse,
} from '../types';

export interface EmployeeState {
  items: Employee[];
  total: number;
  page: number;
  limit: number;
  totalPages: number;
  loading: boolean;
  submitting: boolean;
  error: string | null;
}

export interface CreateEmployeePayload {
  values: EmployeeFormValues;
  params?: EmployeeQueryParams;
  onSuccess?: () => void;
}

export interface UpdateEmployeePayload {
  id: string;
  values: Partial<EmployeeFormValues>;
  params?: EmployeeQueryParams;
  onSuccess?: () => void;
}

export interface DeleteEmployeePayload {
  id: string;
  params?: EmployeeQueryParams;
  onSuccess?: () => void;
}

const initialState: EmployeeState = {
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
    fetchEmployeesRequest: (
      state,
      _action: PayloadAction<EmployeeQueryParams | undefined>,
    ) => {
      state.loading = true;
      state.error = null;
    },
    fetchEmployeesSuccess: (
      state,
      action: PayloadAction<PaginatedEmployeesResponse>,
    ) => {
      state.loading = false;
      state.items = action.payload.data || [];
      state.total = action.payload.total || 0;
      state.page = action.payload.page || 1;
      state.limit = action.payload.limit || 5;
      state.totalPages = action.payload.totalPages || 1;
    },
    fetchEmployeesFailure: (state, action: PayloadAction<string>) => {
      state.loading = false;
      state.error = action.payload;
    },

    createEmployeeRequest: (
      state,
      _action: PayloadAction<CreateEmployeePayload>,
    ) => {
      state.submitting = true;
      state.error = null;
    },
    createEmployeeSuccess: (state) => {
      state.submitting = false;
    },
    createEmployeeFailure: (state, action: PayloadAction<string>) => {
      state.submitting = false;
      state.error = action.payload;
    },

    updateEmployeeRequest: (
      state,
      _action: PayloadAction<UpdateEmployeePayload>,
    ) => {
      state.submitting = true;
      state.error = null;
    },
    updateEmployeeSuccess: (state) => {
      state.submitting = false;
    },
    updateEmployeeFailure: (state, action: PayloadAction<string>) => {
      state.submitting = false;
      state.error = action.payload;
    },

    deleteEmployeeRequest: (
      state,
      _action: PayloadAction<DeleteEmployeePayload>,
    ) => {
      state.submitting = true;
      state.error = null;
    },
    deleteEmployeeSuccess: (state) => {
      state.submitting = false;
    },
    deleteEmployeeFailure: (state, action: PayloadAction<string>) => {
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
