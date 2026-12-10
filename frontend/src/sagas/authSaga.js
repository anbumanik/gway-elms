import { call, put, takeLatest } from 'redux-saga/effects';

import {
  loginAPI,
  registerAPI,
  getProfileAPI,
  updateProfileAPI,
  changePasswordAPI,
} from '../services/authService';
import { showToast } from '../utils/toast';

import {
  loginRequest,
  loginSuccess,
  loginFailure,
  registerRequest,
  registerSuccess,
  registerFailure,
  fetchProfileRequest,
  fetchProfileSuccess,
  fetchProfileFailure,
  updateProfileRequest,
  updateProfileSuccess,
  updateProfileFailure,
  changePasswordRequest,
  changePasswordSuccess,
  changePasswordFailure,
} from '../redux/authSlice';

function getErrorMessage(error, fallback) {
  return error?.response?.data?.message || fallback;
}

function* handleLogin(action) {
  try {
    const { values, onSuccess } = action.payload;
    const response = yield call(loginAPI, values);

    localStorage.setItem('accessToken', response.accessToken);
    localStorage.setItem('user', JSON.stringify(response.user));

    yield put(
      loginSuccess({
        user: response.user,
        accessToken: response.accessToken,
      })
    );

    showToast.success('Login successful');
    if (onSuccess) onSuccess();
  } catch (error) {
    const message = getErrorMessage(error, 'Invalid email or password');
    yield put(loginFailure(message));
    showToast.error(message);
  }
}

function* handleRegister(action) {
  try {
    const { values, onSuccess } = action.payload;
    const response = yield call(registerAPI, values);

    localStorage.setItem('accessToken', response.accessToken);
    localStorage.setItem('user', JSON.stringify(response.user));

    yield put(
      registerSuccess({
        user: response.user,
        accessToken: response.accessToken,
      })
    );

    showToast.success('Registration successful');
    if (onSuccess) onSuccess();
  } catch (error) {
    const message = getErrorMessage(error, 'Registration failed');
    yield put(registerFailure(message));
    showToast.error(message);
  }
}

function* handleFetchProfile() {
  try {
    const user = yield call(getProfileAPI);
    localStorage.setItem('user', JSON.stringify(user));
    yield put(fetchProfileSuccess(user));
  } catch (error) {
    const message = getErrorMessage(error, 'Unable to load profile');
    yield put(fetchProfileFailure(message));
    showToast.error(message);
  }
}

function* handleUpdateProfile(action) {
  try {
    const { values, onSuccess } = action.payload;
    const response = yield call(updateProfileAPI, values);
    const updatedUser = response.user || response;

    localStorage.setItem('user', JSON.stringify(updatedUser));
    yield put(updateProfileSuccess(updatedUser));
    showToast.success('Profile updated successfully');
    if (onSuccess) onSuccess();
  } catch (error) {
    const message = getErrorMessage(error, 'Unable to update profile');
    yield put(updateProfileFailure(message));
    showToast.error(message);
  }
}

function* handleChangePassword(action) {
  try {
    const { values, onSuccess } = action.payload;
    const response = yield call(changePasswordAPI, values);

    const saved = localStorage.getItem('user');
    let updatedUser = response?.user || null;
    if (saved) {
      try {
        const parsed = JSON.parse(saved);
        parsed.isTemporaryPassword = false;
        parsed.tempPasswordExpires = null;
        updatedUser = {
          ...parsed,
          ...(response?.user || {}),
          isTemporaryPassword: false,
          tempPasswordExpires: null,
        };
        localStorage.setItem('user', JSON.stringify(updatedUser));
      } catch {
        // ignore
      }
    }

    yield put(changePasswordSuccess(updatedUser));
    showToast.success('Password updated successfully');
    if (onSuccess) onSuccess();
  } catch (error) {
    const message = getErrorMessage(error, 'Unable to update password');
    yield put(changePasswordFailure(message));
    showToast.error(message);
  }
}

export function* watchAuthSaga() {
  yield takeLatest(loginRequest.type, handleLogin);
  yield takeLatest(registerRequest.type, handleRegister);
  yield takeLatest(fetchProfileRequest.type, handleFetchProfile);
  yield takeLatest(updateProfileRequest.type, handleUpdateProfile);
  yield takeLatest(changePasswordRequest.type, handleChangePassword);
}
