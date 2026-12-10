import { call, put, takeLatest } from 'redux-saga/effects';
import {
  getDepartmentsAPI,
  createDepartmentAPI,
  updateDepartmentAPI,
  deleteDepartmentAPI,
} from '../services/departmentService';
import { showToast } from '../utils/toast';
import {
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
} from '../redux/departmentSlice';

function* handleFetchDepartments() {
  try {
    const data = yield call(getDepartmentsAPI);
    yield put(fetchDepartmentsSuccess(data));
  } catch (error) {
    const message =
      error?.response?.data?.message || 'Unable to load departments';
    yield put(fetchDepartmentsFailure(message));
  }
}

function* handleCreateDepartment(action) {
  try {
    const { values, onSuccess } = action.payload;
    yield call(createDepartmentAPI, values);
    yield put(createDepartmentSuccess());
    showToast.success('Department added successfully');
    yield put(fetchDepartmentsRequest());
    if (onSuccess) onSuccess();
  } catch (error) {
    const message =
      error?.response?.data?.message || 'Unable to add department';
    yield put(createDepartmentFailure(message));
    showToast.error(message);
  }
}

function* handleUpdateDepartment(action) {
  try {
    const { id, values, onSuccess } = action.payload;
    yield call(updateDepartmentAPI, id, values);
    yield put(updateDepartmentSuccess());
    showToast.success('Department updated successfully');
    yield put(fetchDepartmentsRequest());
    if (onSuccess) onSuccess();
  } catch (error) {
    const message =
      error?.response?.data?.message || 'Unable to update department';
    yield put(updateDepartmentFailure(message));
    showToast.error(message);
  }
}

function* handleDeleteDepartment(action) {
  try {
    const { id, onSuccess } = action.payload;
    yield call(deleteDepartmentAPI, id);
    yield put(deleteDepartmentSuccess());
    showToast.success('Department deleted successfully');
    yield put(fetchDepartmentsRequest());
    if (onSuccess) onSuccess();
  } catch (error) {
    const message =
      error?.response?.data?.message || 'Unable to delete department';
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
