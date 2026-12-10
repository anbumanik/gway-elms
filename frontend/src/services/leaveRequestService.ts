import api from './api';
import type {
  LeaveRequest,
  LeaveRequestFormValues,
  ReviewLeaveRequestValues,
} from '../types';

export const getLeaveRequestsAPI = async (): Promise<LeaveRequest[]> => {
  const response = await api.get<LeaveRequest[]>('/leaves');
  return response.data;
};

export const getLeaveHistoryAPI = async (): Promise<LeaveRequest[]> => {
  const response = await api.get<LeaveRequest[]>('/leaves/history');
  return response.data;
};

export const createLeaveRequestAPI = async (
  leaveData: LeaveRequestFormValues,
): Promise<LeaveRequest> => {
  const response = await api.post<LeaveRequest>('/leaves', leaveData);
  return response.data;
};

export const updateLeaveRequestAPI = async (
  id: string,
  leaveData: Partial<LeaveRequestFormValues>,
): Promise<LeaveRequest> => {
  const response = await api.patch<LeaveRequest>(`/leaves/${id}`, leaveData);
  return response.data;
};

export const cancelLeaveRequestAPI = async (
  id: string,
): Promise<LeaveRequest> => {
  const response = await api.patch<LeaveRequest>(`/leaves/${id}/cancel`);
  return response.data;
};

export const reviewLeaveRequestAPI = async (
  id: string,
  reviewData: ReviewLeaveRequestValues,
): Promise<LeaveRequest> => {
  const response = await api.patch<LeaveRequest>(
    `/leaves/${id}/review`,
    reviewData,
  );
  return response.data;
};

export const deleteLeaveRequestAPI = async (
  id: string,
): Promise<{ message: string }> => {
  const response = await api.delete<{ message: string }>(`/leaves/${id}`);
  return response.data;
};
