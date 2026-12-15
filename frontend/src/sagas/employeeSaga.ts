import { PayloadAction } from '@reduxjs/toolkit';
import { call, put, takeLatest } from 'redux-saga/effects';
import {
  createEmployeeFailure,
  createEmployeeRequest,
  CreateEmployeePayload,
  createEmployeeSuccess,
  deleteEmployeeFailure,
  deleteEmployeeRequest,
  DeleteEmployeePayload,
  deleteEmployeeSuccess,
  fetchEmployeesFailure,
  fetchEmployeesRequest,
  fetchEmployeesSuccess,
  fetchPasswordResetRequestsFailure,
  fetchPasswordResetRequestsRequest,
  fetchPasswordResetRequestsSuccess,
  ToggleTemporaryPasswordPayload,
  toggleTemporaryPasswordFailure,
  toggleTemporaryPasswordRequest,
  toggleTemporaryPasswordSuccess,
  updateEmployeeFailure,
  updateEmployeeRequest,
  UpdateEmployeePayload,
  updateEmployeeSuccess,
} from '../redux/employeeSlice';
import {
  createEmployeeAPI,
  deleteEmployeeAPI,
  getEmployeesAPI,
  getPasswordResetRequestsAPI,
  setTemporaryPasswordAPI,
  updateEmployeeAPI,
} from '../services/employeeService';
import type {
  ApiErrorShape,
  EmployeeQueryParams,
  PaginatedEmployeesResponse,
  PasswordResetRequest,
  TemporaryPasswordResponse,
} from '../types';
import { showToast } from '../utils/toast';

function getErrorMessage(error: unknown, fallback: string): string {
  return (error as ApiErrorShape)?.response?.data?.message || fallback;
}

function* handleFetchEmployees(
  action: PayloadAction<EmployeeQueryParams | undefined>,
) {
  try {
    const data: PaginatedEmployeesResponse = yield call(
      getEmployeesAPI,
      action.payload || {},
    );
    yield put(fetchEmployeesSuccess(data));
  } catch (error) {
    yield put(
      fetchEmployeesFailure(getErrorMessage(error, 'Unable to load employees')),
    );
  }
}

function* handleFetchPasswordResetRequests() {
  try {
    const data: PasswordResetRequest[] = yield call(
      getPasswordResetRequestsAPI,
    );
    yield put(fetchPasswordResetRequestsSuccess(data));
  } catch (error) {
    yield put(
      fetchPasswordResetRequestsFailure(
        getErrorMessage(error, 'Unable to load password reset requests'),
      ),
    );
  }
}

function* handleToggleTemporaryPassword(
  action: PayloadAction<ToggleTemporaryPasswordPayload>,
) {
  try {
    const { id, enabled, params } = action.payload;
    const response: TemporaryPasswordResponse = yield call(
      setTemporaryPasswordAPI,
      id,
      enabled,
    );
    yield put(toggleTemporaryPasswordSuccess());
    showToast.success(response.message);
    yield put(fetchEmployeesRequest(params || {}));
    yield put(fetchPasswordResetRequestsRequest());
  } catch (error) {
    const message = getErrorMessage(
      error,
      'Unable to update temporary password',
    );
    yield put(toggleTemporaryPasswordFailure(message));
    showToast.error(message);
  }
}

function* handleCreateEmployee(action: PayloadAction<CreateEmployeePayload>) {
  try {
    const { values, params, onSuccess } = action.payload;
    yield call(createEmployeeAPI, values);
    yield put(createEmployeeSuccess());
    showToast.success('Employee added successfully');
    yield put(fetchEmployeesRequest(params || {}));
    if (onSuccess) onSuccess();
  } catch (error) {
    const message = getErrorMessage(error, 'Unable to add employee');
    yield put(createEmployeeFailure(message));
    showToast.error(message);
  }
}

function* handleUpdateEmployee(action: PayloadAction<UpdateEmployeePayload>) {
  try {
    const { id, values, params, onSuccess } = action.payload;
    yield call(updateEmployeeAPI, id, values);
    yield put(updateEmployeeSuccess());
    showToast.success('Employee updated successfully');
    yield put(fetchEmployeesRequest(params || {}));
    if (onSuccess) onSuccess();
  } catch (error) {
    const message = getErrorMessage(error, 'Unable to update employee');
    yield put(updateEmployeeFailure(message));
    showToast.error(message);
  }
}

function* handleDeleteEmployee(action: PayloadAction<DeleteEmployeePayload>) {
  try {
    const { id, params, onSuccess } = action.payload;
    yield call(deleteEmployeeAPI, id);
    yield put(deleteEmployeeSuccess());
    showToast.success('Employee deleted successfully');
    yield put(fetchEmployeesRequest(params || {}));
    if (onSuccess) onSuccess();
  } catch (error) {
    const message = getErrorMessage(error, 'Unable to delete employee');
    yield put(deleteEmployeeFailure(message));
    showToast.error(message);
  }
}

export function* watchEmployeeSaga() {
  yield takeLatest(fetchEmployeesRequest.type, handleFetchEmployees);
  yield takeLatest(
    fetchPasswordResetRequestsRequest.type,
    handleFetchPasswordResetRequests,
  );
  yield takeLatest(createEmployeeRequest.type, handleCreateEmployee);
  yield takeLatest(updateEmployeeRequest.type, handleUpdateEmployee);
  yield takeLatest(deleteEmployeeRequest.type, handleDeleteEmployee);
  yield takeLatest(
    toggleTemporaryPasswordRequest.type,
    handleToggleTemporaryPassword,
  );
}
