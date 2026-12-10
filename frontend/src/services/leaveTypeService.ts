import api from './api';
import type { LeaveType, LeaveTypeFormValues } from '../types';

export const getLeaveTypesAPI = async (): Promise<LeaveType[]> => {
  const response = await api.get<LeaveType[]>('/leave-types');
  return response.data;
};

export const createLeaveTypeAPI = async (
  leaveTypeData: LeaveTypeFormValues,
): Promise<LeaveType> => {
  const response = await api.post<LeaveType>('/leave-types', leaveTypeData);
  return response.data;
};

export const updateLeaveTypeAPI = async (
  id: string,
  leaveTypeData: Partial<LeaveTypeFormValues>,
): Promise<LeaveType> => {
  const response = await api.patch<LeaveType>(
    `/leave-types/${id}`,
    leaveTypeData,
  );
  return response.data;
};

export const deleteLeaveTypeAPI = async (
  id: string,
): Promise<{ message: string }> => {
  const response = await api.delete<{ message: string }>(`/leave-types/${id}`);
  return response.data;
};
