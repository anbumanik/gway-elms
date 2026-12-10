import { call, put, takeLatest } from 'redux-saga/effects';
import {
  getLeaveRequestsAPI,
  getLeaveHistoryAPI,
  createLeaveRequestAPI,
  updateLeaveRequestAPI,
  cancelLeaveRequestAPI,
  reviewLeaveRequestAPI,
} from '../services/leaveRequestService';
import { showToast } from '../utils/toast';
import {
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
} from '../redux/leaveRequestSlice';

function* handleFetchLeaveRequests() {
  try {
    const data = yield call(getLeaveRequestsAPI);
    yield put(fetchLeaveRequestsSuccess(data));
  } catch (error) {
    const message =
      error?.response?.data?.message || 'Unable to load leave requests';
    yield put(fetchLeaveRequestsFailure(message));
  }
}

function* handleFetchLeaveHistory() {
  try {
    const data = yield call(getLeaveHistoryAPI);
    yield put(fetchLeaveHistorySuccess(data));
  } catch (error) {
    const message =
      error?.response?.data?.message || 'Unable to load leave history';
    yield put(fetchLeaveHistoryFailure(message));
  }
}

function* handleCreateLeaveRequest(action) {
  try {
    const { values, onSuccess } = action.payload;
    yield call(createLeaveRequestAPI, values);
    yield put(createLeaveRequestSuccess());
    showToast.success('Leave request submitted successfully');
    yield put(fetchLeaveRequestsRequest());
    if (onSuccess) onSuccess();
  } catch (error) {
    const message =
      error?.response?.data?.message || 'Unable to submit leave request';
    yield put(createLeaveRequestFailure(message));
    showToast.error(message);
  }
}

function* handleUpdateLeaveRequest(action) {
  try {
    const { id, values, onSuccess } = action.payload;
    yield call(updateLeaveRequestAPI, id, values);
    yield put(updateLeaveRequestSuccess());
    showToast.success('Leave request updated successfully');
    yield put(fetchLeaveRequestsRequest());
    if (onSuccess) onSuccess();
  } catch (error) {
    const message =
      error?.response?.data?.message || 'Unable to update leave request';
    yield put(updateLeaveRequestFailure(message));
    showToast.error(message);
  }
}

function* handleCancelLeaveRequest(action) {
  try {
    const { id, onSuccess } = action.payload;
    yield call(cancelLeaveRequestAPI, id);
    yield put(cancelLeaveRequestSuccess());
    showToast.success('Leave request cancelled');
    yield put(fetchLeaveRequestsRequest());
    if (onSuccess) onSuccess();
  } catch (error) {
    const message =
      error?.response?.data?.message || 'Unable to cancel leave request';
    yield put(cancelLeaveRequestFailure(message));
    showToast.error(message);
  }
}

function* handleReviewLeaveRequest(action) {
  try {
    const { id, values, onSuccess } = action.payload;
    yield call(reviewLeaveRequestAPI, id, values);
    yield put(reviewLeaveRequestSuccess());
    showToast.success(`Leave request ${values.status.toLowerCase()}`);
    yield put(fetchLeaveRequestsRequest());
    if (onSuccess) onSuccess();
  } catch (error) {
    const message =
      error?.response?.data?.message || 'Unable to process leave request';
    yield put(reviewLeaveRequestFailure(message));
    showToast.error(message);
  }
}

export function* watchLeaveRequestSaga() {
  yield takeLatest(fetchLeaveRequestsRequest.type, handleFetchLeaveRequests);
  yield takeLatest(fetchLeaveHistoryRequest.type, handleFetchLeaveHistory);
  yield takeLatest(createLeaveRequest.type, handleCreateLeaveRequest);
  yield takeLatest(updateLeaveRequest.type, handleUpdateLeaveRequest);
  yield takeLatest(cancelLeaveRequest.type, handleCancelLeaveRequest);
  yield takeLatest(reviewLeaveRequest.type, handleReviewLeaveRequest);
}
