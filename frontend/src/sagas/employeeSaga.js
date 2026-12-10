import { call, put, takeLatest } from 'redux-saga/effects';
import {
  getEmployeesAPI,
  createEmployeeAPI,
  updateEmployeeAPI,
  deleteEmployeeAPI,
} from '../services/employeeService';
import { showToast } from '../utils/toast';
import {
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
} from '../redux/employeeSlice';

function* handleFetchEmployees(action) {
  try {
    const data = yield call(getEmployeesAPI, action.payload || {});
    yield put(fetchEmployeesSuccess(data));

  } catch (error) {
    const message =
      error?.response?.data?.message || 'Unable to load employees';
    yield put(fetchEmployeesFailure(message));
  }
}

function* handleCreateEmployee(action) {
  try {
    const { values, params, onSuccess } = action.payload;
    yield call(createEmployeeAPI, values);
    yield put(createEmployeeSuccess());
    showToast.success('Employee added successfully');
    yield put(fetchEmployeesRequest(params || {}));
    if (onSuccess) onSuccess();

  } catch (error) {
    const message =
      error?.response?.data?.message || 'Unable to add employee';
    yield put(createEmployeeFailure(message));
    showToast.error(message);
  }
}

function* handleUpdateEmployee(action) {
  try {
    const { id, values, params, onSuccess } = action.payload;
    yield call(updateEmployeeAPI, id, values);
    yield put(updateEmployeeSuccess());
    showToast.success('Employee updated successfully');
    yield put(fetchEmployeesRequest(params || {}));
    if (onSuccess) onSuccess();

  } catch (error) {
    const message =
      error?.response?.data?.message || 'Unable to update employee';
    yield put(updateEmployeeFailure(message));
    showToast.error(message);
  }
}

function* handleDeleteEmployee(action) {
  try {
    const { id, params, onSuccess } = action.payload;
    yield call(deleteEmployeeAPI, id);
    yield put(deleteEmployeeSuccess());
    showToast.success('Employee deleted successfully');
    yield put(fetchEmployeesRequest(params || {}));
    if (onSuccess) onSuccess();
    
  } catch (error) {
    const message =
      error?.response?.data?.message || 'Unable to delete employee';
    yield put(deleteEmployeeFailure(message));
    showToast.error(message);
  }
}

export function* watchEmployeeSaga() {
  yield takeLatest(fetchEmployeesRequest.type, handleFetchEmployees);
  yield takeLatest(createEmployeeRequest.type, handleCreateEmployee);
  yield takeLatest(updateEmployeeRequest.type, handleUpdateEmployee);
  yield takeLatest(deleteEmployeeRequest.type, handleDeleteEmployee);
}
