import api from './api';

export const getLeaveTypesAPI = async () => {
  const response = await api.get('/leave-types');
  return response.data;
};

export const createLeaveTypeAPI = async (leaveTypeData) => {
  const response = await api.post('/leave-types', leaveTypeData);
  return response.data;
};

export const updateLeaveTypeAPI = async (id, leaveTypeData) => {
  const response = await api.patch(`/leave-types/${id}`, leaveTypeData);
  return response.data;
};

export const deleteLeaveTypeAPI = async (id) => {
  const response = await api.delete(`/leave-types/${id}`);
  return response.data;
};
