import api from './api';

export const getLeaveRequestsAPI = async () => {
  const response = await api.get('/leaves');
  return response.data;
};

export const getLeaveHistoryAPI = async () => {
  const response = await api.get('/leaves/history');
  return response.data;
};

export const createLeaveRequestAPI = async (leaveData) => {
  const response = await api.post('/leaves', leaveData);
  return response.data;
};

export const updateLeaveRequestAPI = async (id, leaveData) => {
  const response = await api.patch(`/leaves/${id}`, leaveData);
  return response.data;
};

export const cancelLeaveRequestAPI = async (id) => {
  const response = await api.patch(`/leaves/${id}/cancel`);
  return response.data;
};

export const reviewLeaveRequestAPI = async (id, reviewData) => {
  const response = await api.patch(`/leaves/${id}/review`, reviewData);
  return response.data;
};

export const deleteLeaveRequestAPI = async (id) => {
  const response = await api.delete(`/leaves/${id}`);
  return response.data;
};
