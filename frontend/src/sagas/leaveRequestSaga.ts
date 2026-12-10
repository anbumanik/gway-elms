import { PayloadAction } from '@reduxjs/toolkit';
import { call, put, takeLatest } from 'redux-saga/effects';
import {
  cancelLeaveRequest,
  cancelLeaveRequestFailure,
  CancelLeaveRequestPayload,
  cancelLeaveRequestSuccess,
  createLeaveRequest,
  createLeaveRequestFailure,
  CreateLeaveRequestPayload,
  createLeaveRequestSuccess,
  fetchLeaveHistoryFailure,
  fetchLeaveHistoryRequest,
  fetchLeaveHistorySuccess,
  fetchLeaveRequestsFailure,
  fetchLeaveRequestsRequest,
  fetchLeaveRequestsSuccess,
  reviewLeaveRequest,
  reviewLeaveRequestFailure,
  ReviewLeaveRequestPayload,
  reviewLeaveRequestSuccess,
  updateLeaveRequest,
  updateLeaveRequestFailure,
  UpdateLeaveRequestPayload,
  updateLeaveRequestSuccess,
} from '../redux/leaveRequestSlice';
import {
  cancelLeaveRequestAPI,
  createLeaveRequestAPI,
  getLeaveHistoryAPI,
  getLeaveRequestsAPI,
  reviewLeaveRequestAPI,
  updateLeaveRequestAPI,
} from '../services/leaveRequestService';
import type { ApiErrorShape, LeaveRequest } from '../types';
import { showToast } from '../utils/toast';

function getErrorMessage(error: unknown, fallback: string): string {
  return (error as ApiErrorShape)?.response?.data?.message || fallback;
}

function* handleFetchLeaveRequests() {
  try {
    const data: LeaveRequest[] = yield call(getLeaveRequestsAPI);
    yield put(fetchLeaveRequestsSuccess(data));
  } catch (error) {
    yield put(
      fetchLeaveRequestsFailure(
        getErrorMessage(error, 'Unable to load leave requests'),
      ),
    );
  }
}

function* handleFetchLeaveHistory() {
  try {
    const data: LeaveRequest[] = yield call(getLeaveHistoryAPI);
    yield put(fetchLeaveHistorySuccess(data));
  } catch (error) {
    yield put(
      fetchLeaveHistoryFailure(
        getErrorMessage(error, 'Unable to load leave history'),
      ),
    );
  }
}

function* handleCreateLeaveRequest(
  action: PayloadAction<CreateLeaveRequestPayload>,
) {
  try {
    const { values, onSuccess } = action.payload;
    yield call(createLeaveRequestAPI, values);
    yield put(createLeaveRequestSuccess());
    showToast.success('Leave request submitted successfully');
    yield put(fetchLeaveRequestsRequest());
    if (onSuccess) onSuccess();
  } catch (error) {
    const message = getErrorMessage(error, 'Unable to submit leave request');
    yield put(createLeaveRequestFailure(message));
    showToast.error(message);
  }
}

function* handleUpdateLeaveRequest(
  action: PayloadAction<UpdateLeaveRequestPayload>,
) {
  try {
    const { id, values, onSuccess } = action.payload;
    yield call(updateLeaveRequestAPI, id, values);
    yield put(updateLeaveRequestSuccess());
    showToast.success('Leave request updated successfully');
    yield put(fetchLeaveRequestsRequest());
    if (onSuccess) onSuccess();
  } catch (error) {
    const message = getErrorMessage(error, 'Unable to update leave request');
    yield put(updateLeaveRequestFailure(message));
    showToast.error(message);
  }
}

function* handleCancelLeaveRequest(
  action: PayloadAction<CancelLeaveRequestPayload>,
) {
  try {
    const { id, onSuccess } = action.payload;
    yield call(cancelLeaveRequestAPI, id);
    yield put(cancelLeaveRequestSuccess());
    showToast.success('Leave request cancelled');
    yield put(fetchLeaveRequestsRequest());
    if (onSuccess) onSuccess();
  } catch (error) {
    const message = getErrorMessage(error, 'Unable to cancel leave request');
    yield put(cancelLeaveRequestFailure(message));
    showToast.error(message);
  }
}

function* handleReviewLeaveRequest(
  action: PayloadAction<ReviewLeaveRequestPayload>,
) {
  try {
    const { id, values, onSuccess } = action.payload;
    yield call(reviewLeaveRequestAPI, id, values);
    yield put(reviewLeaveRequestSuccess());
    showToast.success(`Leave request ${values.status.toLowerCase()}`);
    yield put(fetchLeaveRequestsRequest());
    if (onSuccess) onSuccess();
  } catch (error) {
    const message = getErrorMessage(error, 'Unable to process leave request');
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
