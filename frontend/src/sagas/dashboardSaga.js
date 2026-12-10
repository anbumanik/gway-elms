import { call, put, takeLatest } from 'redux-saga/effects';
import { getDashboardAPI } from '../services/dashboardService';
import {
  fetchDashboardRequest,
  fetchDashboardSuccess,
  fetchDashboardFailure,
} from '../redux/dashboardSlice';

function* handleFetchDashboard() {
  try {
    const data = yield call(getDashboardAPI);
    yield put(fetchDashboardSuccess(data));
  } catch (error) {
    const message =
      error?.response?.data?.message || 'Unable to load dashboard data';
    yield put(fetchDashboardFailure(message));
  }
}

export function* watchDashboardSaga() {
  yield takeLatest(fetchDashboardRequest.type, handleFetchDashboard);
}
