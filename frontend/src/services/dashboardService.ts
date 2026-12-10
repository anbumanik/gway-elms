import api from './api';
import type { DashboardData } from '../types';

export const getDashboardAPI = async (): Promise<DashboardData> => {
  const response = await api.get<DashboardData>('/dashboard');
  return response.data;
};
