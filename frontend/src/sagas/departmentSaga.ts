import { PayloadAction } from '@reduxjs/toolkit';
import { call, put, takeLatest } from 'redux-saga/effects';
import {
  createDepartmentFailure,
  createDepartmentRequest,
  CreateDepartmentPayload,
  createDepartmentSuccess,
  deleteDepartmentFailure,
  deleteDepartmentRequest,
  DeleteDepartmentPayload,
  deleteDepartmentSuccess,
  fetchDepartmentsFailure,
  fetchDepartmentsRequest,
  fetchDepartmentsSuccess,
  updateDepartmentFailure,
  updateDepartmentRequest,
  UpdateDepartmentPayload,
  updateDepartmentSuccess,
} from '../redux/departmentSlice';
import {
  createDepartmentAPI,
  deleteDepartmentAPI,
  getDepartmentsAPI,
  updateDepartmentAPI,
} from '../services/departmentService';
import type { ApiErrorShape, Department } from '../types';
import { showToast } from '../utils/toast';

function getErrorMessage(error: unknown, fallback: string): string {
  return (error as ApiErrorShape)?.response?.data?.message || fallback;
}

function* handleFetchDepartments() {
  try {
    const data: Department[] = yield call(getDepartmentsAPI);
    yield put(fetchDepartmentsSuccess(data));
  } catch (error) {
    yield put(
      fetchDepartmentsFailure(
        getErrorMessage(error, 'Unable to load departments'),
      ),
    );
  }
}

function* handleCreateDepartment(
  action: PayloadAction<CreateDepartmentPayload>,
) {
  try {
    const { values, onSuccess } = action.payload;
    yield call(createDepartmentAPI, values);
    yield put(createDepartmentSuccess());
    showToast.success('Department added successfully');
    yield put(fetchDepartmentsRequest());
    if (onSuccess) onSuccess();
  } catch (error) {
    const message = getErrorMessage(error, 'Unable to add department');
    yield put(createDepartmentFailure(message));
    showToast.error(message);
  }
}

function* handleUpdateDepartment(
  action: PayloadAction<UpdateDepartmentPayload>,
) {
  try {
    const { id, values, onSuccess } = action.payload;
    yield call(updateDepartmentAPI, id, values);
    yield put(updateDepartmentSuccess());
    showToast.success('Department updated successfully');
    yield put(fetchDepartmentsRequest());
    if (onSuccess) onSuccess();
  } catch (error) {
    const message = getErrorMessage(error, 'Unable to update department');
    yield put(updateDepartmentFailure(message));
    showToast.error(message);
  }
}

function* handleDeleteDepartment(
  action: PayloadAction<DeleteDepartmentPayload>,
) {
  try {
    const { id, onSuccess } = action.payload;
    yield call(deleteDepartmentAPI, id);
    yield put(deleteDepartmentSuccess());
    showToast.success('Department deleted successfully');
    yield put(fetchDepartmentsRequest());
    if (onSuccess) onSuccess();
  } catch (error) {
    const message = getErrorMessage(error, 'Unable to delete department');
    yield put(deleteDepartmentFailure(message));
    showToast.error(message);
  }
}

export function* watchDepartmentSaga() {
  yield takeLatest(fetchDepartmentsRequest.type, handleFetchDepartments);
  yield takeLatest(createDepartmentRequest.type, handleCreateDepartment);
  yield takeLatest(updateDepartmentRequest.type, handleUpdateDepartment);
  yield takeLatest(deleteDepartmentRequest.type, handleDeleteDepartment);
}
