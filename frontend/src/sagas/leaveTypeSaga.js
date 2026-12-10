import { call, put, takeLatest } from 'redux-saga/effects';
import {
  getLeaveTypesAPI,
  createLeaveTypeAPI,
  updateLeaveTypeAPI,
  deleteLeaveTypeAPI,
} from '../services/leaveTypeService';
import { showToast } from '../utils/toast';
import {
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
} from '../redux/leaveTypeSlice';

function* handleFetchLeaveTypes() {
  try {
    const data = yield call(getLeaveTypesAPI);
    yield put(fetchLeaveTypesSuccess(data));
  } catch (error) {
    const message =
      error?.response?.data?.message || 'Unable to load leave types';
    yield put(fetchLeaveTypesFailure(message));
  }
}

function* handleCreateLeaveType(action) {
  try {
    const { values, onSuccess } = action.payload;
    yield call(createLeaveTypeAPI, values);
    yield put(createLeaveTypeSuccess());
    showToast.success('Leave type added successfully');
    yield put(fetchLeaveTypesRequest());
    if (onSuccess) onSuccess();
  } catch (error) {
    const message =
      error?.response?.data?.message || 'Unable to add leave type';
    yield put(createLeaveTypeFailure(message));
    showToast.error(message);
  }
}

function* handleUpdateLeaveType(action) {
  try {
    const { id, values, onSuccess } = action.payload;
    yield call(updateLeaveTypeAPI, id, values);
    yield put(updateLeaveTypeSuccess());
    showToast.success('Leave type updated successfully');
    yield put(fetchLeaveTypesRequest());
    if (onSuccess) onSuccess();
  } catch (error) {
    const message =
      error?.response?.data?.message || 'Unable to update leave type';
    yield put(updateLeaveTypeFailure(message));
    showToast.error(message);
  }
}

function* handleDeleteLeaveType(action) {
  try {
    const { id, onSuccess } = action.payload;
    yield call(deleteLeaveTypeAPI, id);
    yield put(deleteLeaveTypeSuccess());
    showToast.success('Leave type deleted successfully');
    yield put(fetchLeaveTypesRequest());
    if (onSuccess) onSuccess();
  } catch (error) {
    const message =
      error?.response?.data?.message || 'Unable to delete leave type';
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
