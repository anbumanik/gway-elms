import { Injectable } from '@nestjs/common';

@Injectable()
export class DashboardService {
  constructor(employeeModel, leaveRequestModel) {
    this.employeeModel = employeeModel;
    this.leaveRequestModel = leaveRequestModel;
  }

  async getDashboardData(user) {
    const today = new Date().toISOString().split('T')[0];
    const leaveFilter =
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
      this.leaveRequestModel.countDocuments({ ...leaveFilter, status: 'Pending' }),
      this.leaveRequestModel.countDocuments({ ...leaveFilter, status: 'Approved' }),
      this.leaveRequestModel.countDocuments({ ...leaveFilter, status: 'Rejected' }),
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
