import api from './api';
import type { Department, DepartmentFormValues } from '../types';

export const getDepartmentsAPI = async (): Promise<Department[]> => {
  const response = await api.get<Department[]>('/departments');
  return response.data;
};

export const createDepartmentAPI = async (
  departmentData: DepartmentFormValues,
): Promise<Department> => {
  const response = await api.post<Department>('/departments', departmentData);
  return response.data;
};

export const updateDepartmentAPI = async (
  id: string,
  departmentData: Partial<DepartmentFormValues>,
): Promise<Department> => {
  const response = await api.patch<Department>(
    `/departments/${id}`,
    departmentData,
  );
  return response.data;
};

export const deleteDepartmentAPI = async (
  id: string,
): Promise<{ message: string }> => {
  const response = await api.delete<{ message: string }>(`/departments/${id}`);
  return response.data;
};
