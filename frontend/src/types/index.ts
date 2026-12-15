export type UserRole = 'ADMIN' | 'MANAGER' | 'EMPLOYEE';
export type EmployeeRole = 'EMPLOYEE' | 'MANAGER';
export type ActiveStatus = 'Active' | 'Inactive';
export type EmployeeStatus = 'Active' | 'Inactive' | 'On Leave';
export type LeaveRequestStatus =
  'Pending' | 'Approved' | 'Rejected' | 'Cancelled';

export interface User {
  id?: string;
  _id?: string;
  userId?: string;
  name: string;
  email: string;
  phone?: string;
  department?: string;
  designation?: string;
  role: UserRole;
  isActive?: boolean;
  isTemporaryPassword?: boolean;
  tempPasswordExpires?: string | null;
}

export interface AuthResponse {
  message?: string;
  accessToken: string;
  user: User;
}

export interface ChangePasswordResponse {
  message: string;
  user?: User;
}

export interface ProfileResponse {
  message?: string;
  user?: User;
}

export interface LoginValues {
  email: string;
  password: string;
}

export interface ForgotPasswordValues {
  email: string;
}

export interface RegisterValues {
  name: string;
  email: string;
  password: string;
  role?: UserRole;
  phone?: string;
  department?: string;
  designation?: string;
}

export interface ChangePasswordValues {
  currentPassword: string;
  newPassword: string;
}

export interface UpdateProfileValues {
  name?: string;
  email?: string;
  phone?: string;
  department?: string;
  designation?: string;
}

export interface Employee {
  id?: string;
  _id?: string;
  employeeId: string;
  name: string;
  email: string;
  phone: string;
  role: EmployeeRole;
  department: string;
  designation: string;
  doj: string;
  leaveBalance: number;
  status: EmployeeStatus;
  isTemporaryPassword?: boolean;
}

export interface EmployeeFormValues {
  employeeId?: string;
  name: string;
  email: string;
  phone: string;
  role: EmployeeRole;
  department: string;
  designation: string;
  doj: string;
  leaveBalance: number;
  status: EmployeeStatus;
}

export interface EmployeeQueryParams {
  search?: string;
  page?: number;
  limit?: number;
  sortBy?: string;
  sortOrder?: 'asc' | 'desc';
  all?: string;
}

export interface PaginatedEmployeesResponse {
  data: Employee[];
  total: number;
  page: number;
  limit: number;
  totalPages: number;
}

export interface PasswordResetRequest {
  id: string;
  name: string;
  email: string;
  requestedAt: string;
  accountId: string;
}

export interface TemporaryPasswordResponse {
  message: string;
  isTemporaryPassword: boolean;
  tempPasswordExpires: string | null;
}

export interface Department {
  id?: string;
  _id?: string;
  departmentCode: string;
  name: string;
  description: string;
  status: ActiveStatus;
}

export interface DepartmentFormValues {
  name: string;
  description: string;
  status: ActiveStatus;
}

export interface LeaveType {
  id?: string;
  _id?: string;
  name: string;
  maxDays: number;
  description: string;
  status: ActiveStatus;
}

export interface LeaveTypeFormValues {
  name: string;
  maxDays: number;
  description: string;
  status: ActiveStatus;
}

export interface LeaveRequest {
  id?: string;
  _id?: string;
  userId?: string | null;
  employeeRef?: string | null;
  employeeId?: string;
  employeeName: string;
  leaveType: string;
  fromDate: string;
  toDate: string;
  days: number;
  leaveBalance?: number;
  department?: string;
  designation?: string;
  reason: string;
  comments?: string;
  status: LeaveRequestStatus;
  reviewedBy?: string;
  reviewedAt?: string | null;
}

export interface LeaveRequestFormValues {
  employeeRef?: string;
  employeeId?: string;
  employeeName: string;
  leaveType: string;
  fromDate: string;
  toDate: string;
  reason: string;
}

export interface ReviewLeaveRequestValues {
  status: 'Approved' | 'Rejected';
  comments: string;
}

export interface DashboardStatistics {
  totalEmployees: number;
  totalLeaveRequests: number;
  pendingRequests: number;
  approvedLeaves: number;
  rejectedLeaves: number;
  employeesOnLeaveToday: number;
}

export interface DashboardData {
  statistics: DashboardStatistics;
  recentRequests: LeaveRequest[];
}

export interface SelectOption {
  label: string;
  value: string;
}

export interface ApiErrorShape {
  response?: {
    data?: {
      message?: string;
    };
  };
}
