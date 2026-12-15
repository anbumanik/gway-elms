import {
  BadRequestException,
  ForbiddenException,
  Injectable,
  NotFoundException,
} from '@nestjs/common';
import type { Employee, LeaveRequest, Prisma } from '@prisma/client';
import { AuthenticatedUser } from '../common/interfaces/auth.interface';
import { PrismaService } from '../prisma/prisma.service';
import { CreateLeaveRequestDto } from './dto/create-leave-request.dto';
import { ReviewLeaveRequestDto } from './dto/review-leave-request.dto';
import { UpdateLeaveRequestDto } from './dto/update-leave-request.dto';

export interface EnrichedLeaveRequest extends LeaveRequest {
  leaveBalance: number;
  department: string;
  designation: string;
}

@Injectable()
export class LeaveRequestsService {
  constructor(private readonly prisma: PrismaService) {}

  calculateDays(fromDate: string, toDate: string): number {
    const start = new Date(`${fromDate}T00:00:00Z`);
    const end = new Date(`${toDate}T00:00:00Z`);

    if (Number.isNaN(start.getTime()) || Number.isNaN(end.getTime())) {
      throw new BadRequestException('Invalid date format');
    }

    if (end < start) {
      throw new BadRequestException('To date must be on or after from date');
    }

    const diffTime = end.getTime() - start.getTime();
    return Math.floor(diffTime / (1000 * 60 * 60 * 24)) + 1;
  }

  async enrichWithEmployeeData(
    requests: LeaveRequest[],
  ): Promise<EnrichedLeaveRequest[]> {
    const employees = await this.prisma.employee.findMany();
    const empByRef = new Map(employees.map((e) => [e.id, e]));
    const empById = new Map(employees.map((e) => [e.employeeId, e]));
    const empByName = new Map(
      employees.map((e) => [e.name.toLowerCase().trim(), e]),
    );

    return requests.map((req) => {
      let emp: Employee | null = null;
      if (req.employeeRef && empByRef.has(req.employeeRef)) {
        emp = empByRef.get(req.employeeRef) || null;
      } else if (req.employeeId && empById.has(req.employeeId)) {
        emp = empById.get(req.employeeId) || null;
      } else if (
        req.employeeName &&
        empByName.has(req.employeeName.toLowerCase().trim())
      ) {
        emp = empByName.get(req.employeeName.toLowerCase().trim()) || null;
      }

      return {
        ...req,
        leaveBalance: emp ? emp.leaveBalance : 20,
        employeeId: emp ? emp.employeeId : req.employeeId || '',
        department: emp?.department || '',
        designation: emp?.designation || '',
      };
    });
  }

  private async resolveEmployee(
    params: {
      employeeRef?: string | null;
      employeeId?: string;
      email?: string;
      employeeName?: string;
    },
    client: Prisma.TransactionClient | PrismaService = this.prisma,
  ): Promise<Employee | null> {
    if (params.employeeRef) {
      const byRef = await client.employee.findUnique({
        where: { id: params.employeeRef },
      });
      if (byRef) return byRef;
    }

    if (params.employeeId) {
      const byEmpId = await client.employee.findUnique({
        where: { employeeId: params.employeeId },
      });
      if (byEmpId) return byEmpId;
    }

    if (params.email) {
      const byEmail = await client.employee.findUnique({
        where: { email: params.email.toLowerCase() },
      });
      if (byEmail) return byEmail;
    }

    if (params.employeeName) {
      const byName = await client.employee.findFirst({
        where: {
          name: { equals: params.employeeName.trim(), mode: 'insensitive' },
        },
      });
      if (byName) return byName;
    }

    return null;
  }

  async findAll(user?: AuthenticatedUser): Promise<EnrichedLeaveRequest[]> {
    const where: Prisma.LeaveRequestWhereInput =
      user?.role === 'EMPLOYEE' ? { userId: user.userId } : {};

    const requests = await this.prisma.leaveRequest.findMany({
      where,
      orderBy: { createdAt: 'desc' },
    });

    return this.enrichWithEmployeeData(requests);
  }

  async findHistory(user?: AuthenticatedUser): Promise<EnrichedLeaveRequest[]> {
    const where: Prisma.LeaveRequestWhereInput = {
      status: { in: ['Approved', 'Rejected', 'Cancelled'] },
    };
    if (user?.role === 'EMPLOYEE') {
      where.userId = user.userId;
    }

    const requests = await this.prisma.leaveRequest.findMany({
      where,
      orderBy: { updatedAt: 'desc' },
    });

    return this.enrichWithEmployeeData(requests);
  }

  async findOne(id: string): Promise<EnrichedLeaveRequest> {
    const leaveRequest = await this.prisma.leaveRequest.findUnique({
      where: { id },
    });
    if (!leaveRequest) {
      throw new NotFoundException('Leave request not found');
    }
    const [enriched] = await this.enrichWithEmployeeData([leaveRequest]);
    return enriched;
  }

  async create(
    createData: CreateLeaveRequestDto,
    user?: AuthenticatedUser,
  ): Promise<LeaveRequest> {
    const days = this.calculateDays(createData.fromDate, createData.toDate);

    const employee = await this.resolveEmployee({
      employeeRef: createData.employeeRef,
      employeeId: createData.employeeId,
      email: user?.email,
      employeeName: createData.employeeName,
    });

    return this.prisma.leaveRequest.create({
      data: {
        userId: user?.userId || null,
        employeeRef: employee?.id || null,
        employeeId: employee?.employeeId || createData.employeeId || '',
        employeeName: createData.employeeName.trim(),
        leaveType: createData.leaveType.trim(),
        fromDate: createData.fromDate,
        toDate: createData.toDate,
        days,
        reason: createData.reason.trim(),
        status: 'Pending',
        comments: '',
      },
    });
  }

  async update(
    id: string,
    updateData: UpdateLeaveRequestDto,
  ): Promise<LeaveRequest> {
    const leaveRequest = await this.prisma.leaveRequest.findUnique({
      where: { id },
    });
    if (!leaveRequest) {
      throw new NotFoundException('Leave request not found');
    }

    if (leaveRequest.status !== 'Pending') {
      throw new BadRequestException(
        'Only pending leave requests can be edited',
      );
    }

    const nextFromDate = updateData.fromDate || leaveRequest.fromDate;
    const nextToDate = updateData.toDate || leaveRequest.toDate;
    const days = this.calculateDays(nextFromDate, nextToDate);

    let nextEmployeeRef = leaveRequest.employeeRef;
    if (updateData.employeeRef !== undefined) {
      if (updateData.employeeRef) {
        const matched = await this.prisma.employee.findUnique({
          where: { id: updateData.employeeRef },
        });
        nextEmployeeRef = matched ? matched.id : null;
      } else {
        nextEmployeeRef = null;
      }
    }

    return this.prisma.leaveRequest.update({
      where: { id },
      data: {
        employeeRef: nextEmployeeRef,
        employeeId:
          updateData.employeeId !== undefined
            ? updateData.employeeId
            : leaveRequest.employeeId,
        employeeName:
          updateData.employeeName !== undefined
            ? updateData.employeeName.trim()
            : leaveRequest.employeeName,
        leaveType:
          updateData.leaveType !== undefined
            ? updateData.leaveType.trim()
            : leaveRequest.leaveType,
        reason:
          updateData.reason !== undefined
            ? updateData.reason.trim()
            : leaveRequest.reason,
        fromDate: nextFromDate,
        toDate: nextToDate,
        days,
      },
    });
  }

  async cancel(id: string, user?: AuthenticatedUser): Promise<LeaveRequest> {
    const leaveRequest = await this.prisma.leaveRequest.findUnique({
      where: { id },
    });
    if (!leaveRequest) {
      throw new NotFoundException('Leave request not found');
    }

    if (leaveRequest.status !== 'Pending') {
      throw new BadRequestException(
        'Only pending leave requests can be cancelled',
      );
    }

    if (user && user.role !== 'EMPLOYEE') {
      throw new ForbiddenException(
        'Only the employee who applied can cancel this leave request',
      );
    }

    if (
      user &&
      leaveRequest.userId &&
      String(leaveRequest.userId) !== String(user.userId)
    ) {
      throw new ForbiddenException(
        'You can only cancel your own leave requests',
      );
    }

    return this.prisma.leaveRequest.update({
      where: { id },
      data: { status: 'Cancelled' },
    });
  }

  async review(
    id: string,
    reviewData: ReviewLeaveRequestDto,
    reviewerName = 'Admin',
  ): Promise<LeaveRequest> {
    const leaveRequest = await this.prisma.leaveRequest.findUnique({
      where: { id },
    });
    if (!leaveRequest) {
      throw new NotFoundException('Leave request not found');
    }

    if (leaveRequest.status !== 'Pending') {
      throw new BadRequestException(
        'This leave request has already been processed',
      );
    }

    return this.prisma.$transaction(async (tx) => {
      const reviewResult = await tx.leaveRequest.updateMany({
        where: { id, status: 'Pending' },
        data: {
          status: reviewData.status,
          comments: (reviewData.comments || '').trim(),
          reviewedBy: reviewerName,
          reviewedAt: new Date(),
        },
      });

      if (reviewResult.count === 0) {
        throw new BadRequestException(
          'This leave request has already been processed',
        );
      }

      if (reviewData.status === 'Approved') {
        const employee = await this.resolveEmployee(
          {
            employeeRef: leaveRequest.employeeRef,
            employeeId: leaveRequest.employeeId,
            employeeName: leaveRequest.employeeName,
          },
          tx,
        );

        if (employee) {
          const deducted = await tx.employee.updateMany({
            where: {
              id: employee.id,
              leaveBalance: { gte: leaveRequest.days },
            },
            data: { leaveBalance: { decrement: leaveRequest.days } },
          });

          if (deducted.count === 0) {
            await tx.employee.updateMany({
              where: {
                id: employee.id,
                leaveBalance: { lt: leaveRequest.days },
              },
              data: { leaveBalance: 0 },
            });
          }
        }
      }

      const reviewedRequest = await tx.leaveRequest.findUnique({
        where: { id },
      });
      if (!reviewedRequest) {
        throw new NotFoundException('Leave request not found');
      }
      return reviewedRequest;
    });
  }

  async remove(id: string): Promise<{ message: string }> {
    const existing = await this.prisma.leaveRequest.findUnique({
      where: { id },
    });
    if (!existing) {
      throw new NotFoundException('Leave request not found');
    }

    await this.prisma.leaveRequest.delete({
      where: { id },
    });
    return { message: 'Leave request deleted successfully' };
  }
}
