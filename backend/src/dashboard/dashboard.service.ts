import { Injectable } from '@nestjs/common';
import type { LeaveRequest, Prisma } from '@prisma/client';
import { AuthenticatedUser } from '../common/interfaces/auth.interface';
import { PrismaService } from '../prisma/prisma.service';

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
  recentRequests: LeaveRequest[];
}

@Injectable()
export class DashboardService {
  constructor(private readonly prisma: PrismaService) {}

  async getDashboardData(user?: AuthenticatedUser): Promise<DashboardResponse> {
    const today = new Date().toISOString().split('T')[0];
    const leaveFilter: Prisma.LeaveRequestWhereInput =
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
      this.prisma.employee.count(),
      this.prisma.leaveRequest.count({ where: leaveFilter }),
      this.prisma.leaveRequest.count({
        where: { ...leaveFilter, status: 'Pending' },
      }),
      this.prisma.leaveRequest.count({
        where: { ...leaveFilter, status: 'Approved' },
      }),
      this.prisma.leaveRequest.count({
        where: { ...leaveFilter, status: 'Rejected' },
      }),
      this.prisma.leaveRequest.count({
        where: {
          ...leaveFilter,
          status: 'Approved',
          fromDate: { lte: today },
          toDate: { gte: today },
        },
      }),
      this.prisma.leaveRequest.findMany({
        where: leaveFilter,
        orderBy: { createdAt: 'desc' },
        take: 5,
      }),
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
