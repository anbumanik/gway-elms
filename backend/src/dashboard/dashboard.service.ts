import { Injectable } from '@nestjs/common';
import { InjectModel } from '@nestjs/mongoose';
import { Model, QueryFilter } from 'mongoose';
import { AuthenticatedUser } from '../common/interfaces/auth.interface';
import { EmployeeDocument } from '../employees/schemas/employee.schema';
import {
  LeaveRequest,
  LeaveRequestDocument,
} from '../leave-requests/schemas/leave-request.schema';

export interface DashboardStatistics {
  totalEmployees: number;
  totalLeaveRequests: number;
  pendingRequests: number;
  approvedLeaves: number;
  rejectedLeaves: number;
  employeesOnLeaveToday: number;
}

export interface DashboardResponse {
  statistics: DashboardStatistics;
  recentRequests: LeaveRequestDocument[];
}

@Injectable()
export class DashboardService {
  constructor(
    @InjectModel('Employee')
    private readonly employeeModel: Model<EmployeeDocument>,
    @InjectModel('LeaveRequest')
    private readonly leaveRequestModel: Model<LeaveRequestDocument>,
  ) {}

  async getDashboardData(user?: AuthenticatedUser): Promise<DashboardResponse> {
    const today = new Date().toISOString().split('T')[0];
    const leaveFilter: QueryFilter<LeaveRequest> =
      user?.role === 'EMPLOYEE' ? { userId: user.userId } : {};

    const [
      totalEmployees,
      totalLeaveRequests,
      pendingRequests,
      approvedLeaves,
      rejectedLeaves,
      employeesOnLeaveToday,
      recentRequests,
    ] = await Promise.all([
      this.employeeModel.countDocuments(),
      this.leaveRequestModel.countDocuments(leaveFilter),
      this.leaveRequestModel.countDocuments({
        ...leaveFilter,
        status: 'Pending',
      }),
      this.leaveRequestModel.countDocuments({
        ...leaveFilter,
        status: 'Approved',
      }),
      this.leaveRequestModel.countDocuments({
        ...leaveFilter,
        status: 'Rejected',
      }),
      this.leaveRequestModel.countDocuments({
        ...leaveFilter,
        status: 'Approved',
        fromDate: { $lte: today },
        toDate: { $gte: today },
      }),
      this.leaveRequestModel.find(leaveFilter).sort({ createdAt: -1 }).limit(5),
    ]);

    return {
      statistics: {
        totalEmployees,
        totalLeaveRequests,
        pendingRequests,
        approvedLeaves,
        rejectedLeaves,
        employeesOnLeaveToday,
      },
      recentRequests,
    };
  }
}
