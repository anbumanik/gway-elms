import api from './api';

export const getEmployeesAPI = async (params = {}) => {
  const response = await api.get('/employees', { params });
  return response.data;
};

export const createEmployeeAPI = async (employeeData) => {
  const response = await api.post('/employees', employeeData);
  return response.data;
};

export const updateEmployeeAPI = async (id, employeeData) => {
  const response = await api.patch(`/employees/${id}`, employeeData);
  return response.data;
};

export const deleteEmployeeAPI = async (id) => {
  const response = await api.delete(`/employees/${id}`);
  return response.data;
};
