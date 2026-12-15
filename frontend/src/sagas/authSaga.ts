import { PayloadAction } from '@reduxjs/toolkit';
import { call, put, takeLatest } from 'redux-saga/effects';

import {
  changePasswordAPI,
  forgotPasswordAPI,
  getProfileAPI,
  loginAPI,
  registerAPI,
  updateProfileAPI,
} from '../services/authService';
import { showToast } from '../utils/toast';
import {
  changePasswordFailure,
  changePasswordRequest,
  ChangePasswordRequestPayload,
  changePasswordSuccess,
  fetchProfileFailure,
  fetchProfileRequest,
  fetchProfileSuccess,
  loginFailure,
  loginRequest,
  LoginRequestPayload,
  loginSuccess,
  forgotPasswordFailure,
  forgotPasswordRequest,
  ForgotPasswordRequestPayload,
  forgotPasswordSuccess,
  registerFailure,
  registerRequest,
  RegisterRequestPayload,
  registerSuccess,
  updateProfileFailure,
  updateProfileRequest,
  UpdateProfileRequestPayload,
  updateProfileSuccess,
} from '../redux/authSlice';
import type {
  ApiErrorShape,
  AuthResponse,
  ChangePasswordResponse,
  ProfileResponse,
  User,
} from '../types';

function getErrorMessage(error: unknown, fallback: string): string {
  const apiError = error as ApiErrorShape;
  return apiError?.response?.data?.message || fallback;
}

function* handleLogin(action: PayloadAction<LoginRequestPayload>) {
  try {
    const { values, onSuccess } = action.payload;
    const response: AuthResponse = yield call(loginAPI, values);

    localStorage.setItem('accessToken', response.accessToken);
    localStorage.setItem('user', JSON.stringify(response.user));

    yield put(
      loginSuccess({
        user: response.user,
        accessToken: response.accessToken,
      }),
    );

    showToast.success('Login successful');
    if (onSuccess) onSuccess();
  } catch (error) {
    const message = getErrorMessage(error, 'Invalid email or password');
    yield put(loginFailure(message));
    showToast.error(message);
  }
}

function* handleForgotPassword(
  action: PayloadAction<ForgotPasswordRequestPayload>,
) {
  try {
    const { values, onSuccess } = action.payload;
    const response: { message: string } = yield call(forgotPasswordAPI, values);
    yield put(forgotPasswordSuccess());
    showToast.success(response.message);
    if (onSuccess) onSuccess();
  } catch (error) {
    const message = getErrorMessage(
      error,
      'Unable to submit password reset request',
    );
    yield put(forgotPasswordFailure(message));
    showToast.error(message);
  }
}

function* handleRegister(action: PayloadAction<RegisterRequestPayload>) {
  try {
    const { values, onSuccess } = action.payload;
    const response: AuthResponse = yield call(registerAPI, values);

    localStorage.setItem('accessToken', response.accessToken);
    localStorage.setItem('user', JSON.stringify(response.user));

    yield put(
      registerSuccess({
        user: response.user,
        accessToken: response.accessToken,
      }),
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
    const user: User = yield call(getProfileAPI);
    localStorage.setItem('user', JSON.stringify(user));
    yield put(fetchProfileSuccess(user));
  } catch (error) {
    const message = getErrorMessage(error, 'Unable to load profile');
    yield put(fetchProfileFailure(message));
    showToast.error(message);
  }
}

function* handleUpdateProfile(
  action: PayloadAction<UpdateProfileRequestPayload>,
) {
  try {
    const { values, onSuccess } = action.payload;
    const response: ProfileResponse | User = yield call(
      updateProfileAPI,
      values,
    );
    const updatedUser: User =
      'user' in response && response.user ? response.user : (response as User);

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

function* handleChangePassword(
  action: PayloadAction<ChangePasswordRequestPayload>,
) {
  try {
    const { values, onSuccess } = action.payload;
    const response: ChangePasswordResponse = yield call(
      changePasswordAPI,
      values,
    );

    const saved = localStorage.getItem('user');
    let updatedUser: User | null = response?.user || null;
    if (saved) {
      try {
        const parsed = JSON.parse(saved) as User;
        updatedUser = {
          ...parsed,
          ...(response?.user || {}),
          isTemporaryPassword: false,
          tempPasswordExpires: null,
        };
        localStorage.setItem('user', JSON.stringify(updatedUser));
      } catch {
        // ignore invalid localStorage JSON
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
  yield takeLatest(forgotPasswordRequest.type, handleForgotPassword);
  yield takeLatest(registerRequest.type, handleRegister);
  yield takeLatest(fetchProfileRequest.type, handleFetchProfile);
  yield takeLatest(updateProfileRequest.type, handleUpdateProfile);
  yield takeLatest(changePasswordRequest.type, handleChangePassword);
}
