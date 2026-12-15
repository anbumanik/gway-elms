import api from './api';
import type {
  AuthResponse,
  ChangePasswordResponse,
  ChangePasswordValues,
  ForgotPasswordValues,
  LoginValues,
  ProfileResponse,
  RegisterValues,
  UpdateProfileValues,
  User,
} from '../types';

export const loginAPI = async (
  credentials: LoginValues,
): Promise<AuthResponse> => {
  const response = await api.post<AuthResponse>('/auth/login', credentials);
  return response.data;
};

export const forgotPasswordAPI = async (
  values: ForgotPasswordValues,
): Promise<{ message: string }> => {
  const response = await api.post<{ message: string }>(
    '/auth/forgot-password',
    values,
  );
  return response.data;
};

export const registerAPI = async (
  userData: RegisterValues,
): Promise<AuthResponse> => {
  const response = await api.post<AuthResponse>('/auth/register', userData);
  return response.data;
};

export const getProfileAPI = async (): Promise<User> => {
  const response = await api.get<User>('/auth/profile');
  return response.data;
};

export const updateProfileAPI = async (
  profileData: UpdateProfileValues,
): Promise<ProfileResponse> => {
  const response = await api.patch<ProfileResponse>(
    '/auth/profile',
    profileData,
  );
  return response.data;
};

export const changePasswordAPI = async (
  passwordData: ChangePasswordValues,
): Promise<ChangePasswordResponse> => {
  const response = await api.patch<ChangePasswordResponse>(
    '/auth/change-password',
    passwordData,
  );
  return response.data;
};
