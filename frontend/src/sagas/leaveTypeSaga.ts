import { PayloadAction } from '@reduxjs/toolkit';
import { call, put, takeLatest } from 'redux-saga/effects';
import {
  createLeaveTypeFailure,
  createLeaveTypeRequest,
  CreateLeaveTypePayload,
  createLeaveTypeSuccess,
  deleteLeaveTypeFailure,
  deleteLeaveTypeRequest,
  DeleteLeaveTypePayload,
  deleteLeaveTypeSuccess,
  fetchLeaveTypesFailure,
  fetchLeaveTypesRequest,
  fetchLeaveTypesSuccess,
  updateLeaveTypeFailure,
  updateLeaveTypeRequest,
  UpdateLeaveTypePayload,
  updateLeaveTypeSuccess,
} from '../redux/leaveTypeSlice';
import {
  createLeaveTypeAPI,
  deleteLeaveTypeAPI,
  getLeaveTypesAPI,
  updateLeaveTypeAPI,
} from '../services/leaveTypeService';
import type { ApiErrorShape, LeaveType } from '../types';
import { showToast } from '../utils/toast';

function getErrorMessage(error: unknown, fallback: string): string {
  return (error as ApiErrorShape)?.response?.data?.message || fallback;
}

function* handleFetchLeaveTypes() {
  try {
    const data: LeaveType[] = yield call(getLeaveTypesAPI);
    yield put(fetchLeaveTypesSuccess(data));
  } catch (error) {
    yield put(
      fetchLeaveTypesFailure(
        getErrorMessage(error, 'Unable to load leave types'),
      ),
    );
  }
}

function* handleCreateLeaveType(action: PayloadAction<CreateLeaveTypePayload>) {
  try {
    const { values, onSuccess } = action.payload;
    yield call(createLeaveTypeAPI, values);
    yield put(createLeaveTypeSuccess());
    showToast.success('Leave type added successfully');
    yield put(fetchLeaveTypesRequest());
    if (onSuccess) onSuccess();
  } catch (error) {
    const message = getErrorMessage(error, 'Unable to add leave type');
    yield put(createLeaveTypeFailure(message));
    showToast.error(message);
  }
}

function* handleUpdateLeaveType(action: PayloadAction<UpdateLeaveTypePayload>) {
  try {
    const { id, values, onSuccess } = action.payload;
    yield call(updateLeaveTypeAPI, id, values);
    yield put(updateLeaveTypeSuccess());
    showToast.success('Leave type updated successfully');
    yield put(fetchLeaveTypesRequest());
    if (onSuccess) onSuccess();
  } catch (error) {
    const message = getErrorMessage(error, 'Unable to update leave type');
    yield put(updateLeaveTypeFailure(message));
    showToast.error(message);
  }
}

function* handleDeleteLeaveType(action: PayloadAction<DeleteLeaveTypePayload>) {
  try {
    const { id, onSuccess } = action.payload;
    yield call(deleteLeaveTypeAPI, id);
    yield put(deleteLeaveTypeSuccess());
    showToast.success('Leave type deleted successfully');
    yield put(fetchLeaveTypesRequest());
    if (onSuccess) onSuccess();
  } catch (error) {
    const message = getErrorMessage(error, 'Unable to delete leave type');
    yield put(deleteLeaveTypeFailure(message));
    showToast.error(message);
  }
}

export function* watchLeaveTypeSaga() {
  yield takeLatest(fetchLeaveTypesRequest.type, handleFetchLeaveTypes);
  yield takeLatest(createLeaveTypeRequest.type, handleCreateLeaveType);
  yield takeLatest(updateLeaveTypeRequest.type, handleUpdateLeaveType);
  yield takeLatest(deleteLeaveTypeRequest.type, handleDeleteLeaveType);
}
