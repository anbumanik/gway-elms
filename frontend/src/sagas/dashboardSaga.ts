import { call, put, takeLatest } from 'redux-saga/effects';
import {
  fetchDashboardFailure,
  fetchDashboardRequest,
  fetchDashboardSuccess,
} from '../redux/dashboardSlice';
import { getDashboardAPI } from '../services/dashboardService';
import type { ApiErrorShape, DashboardData } from '../types';

function* handleFetchDashboard() {
  try {
    const data: DashboardData = yield call(getDashboardAPI);
    yield put(fetchDashboardSuccess(data));
  } catch (error) {
    const message =
      (error as ApiErrorShape)?.response?.data?.message ||
      'Unable to load dashboard data';
    yield put(fetchDashboardFailure(message));
  }
}

export function* watchDashboardSaga() {
  yield takeLatest(fetchDashboardRequest.type, handleFetchDashboard);
}
