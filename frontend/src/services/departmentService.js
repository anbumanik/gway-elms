import api from './api';

export const getDepartmentsAPI = async () => {
  const response = await api.get('/departments');
  return response.data;
};

export const createDepartmentAPI = async (departmentData) => {
  const response = await api.post('/departments', departmentData);
  return response.data;
};

export const updateDepartmentAPI = async (id, departmentData) => {
  const response = await api.patch(`/departments/${id}`, departmentData);
  return response.data;
};

export const deleteDepartmentAPI = async (id) => {
  const response = await api.delete(`/departments/${id}`);
  return response.data;
};
