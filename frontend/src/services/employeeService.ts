import api from './api';
import type {
  Employee,
  EmployeeFormValues,
  EmployeeQueryParams,
  PaginatedEmployeesResponse,
} from '../types';

export const getEmployeesAPI = async (
  params: EmployeeQueryParams = {},
): Promise<PaginatedEmployeesResponse> => {
  const response = await api.get<PaginatedEmployeesResponse>('/employees', {
    params,
  });
  return response.data;
};

export const createEmployeeAPI = async (
  employeeData: EmployeeFormValues,
): Promise<Employee> => {
  const response = await api.post<Employee>('/employees', employeeData);
  return response.data;
};

export const updateEmployeeAPI = async (
  id: string,
  employeeData: Partial<EmployeeFormValues>,
): Promise<Employee> => {
  const response = await api.patch<Employee>(`/employees/${id}`, employeeData);
  return response.data;
};

export const deleteEmployeeAPI = async (
  id: string,
): Promise<{ message: string }> => {
  const response = await api.delete<{ message: string }>(`/employees/${id}`);
  return response.data;
};
