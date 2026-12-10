import api from './api';

export const getDashboardAPI = async () => {
  const response = await api.get('/dashboard');
  return response.data;
};
