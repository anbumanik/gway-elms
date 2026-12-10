import api from './api';

export const loginAPI = async (credentials) => {
  const response = await api.post('/auth/login', credentials);
  return response.data;
};

export const registerAPI = async (userData) => {
  const response = await api.post('/auth/register', userData);
  return response.data;
};

export const getProfileAPI = async () => {
  const response = await api.get('/auth/profile');
  return response.data;
};

export const updateProfileAPI = async (profileData) => {
  const response = await api.patch('/auth/profile', profileData);
  return response.data;
};

export const changePasswordAPI = async (passwordData) => {
  const response = await api.patch('/auth/change-password', passwordData);
  return response.data;
};
