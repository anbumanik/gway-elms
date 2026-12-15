jest.mock('@nestjs/common', () => ({
  BadRequestException: class BadRequestException extends Error {},
  ForbiddenException: class ForbiddenException extends Error {},
  Injectable: () => () => undefined,
  NotFoundException: class NotFoundException extends Error {},
}));
jest.mock('../prisma/prisma.service', () => ({
  PrismaService: class PrismaService {},
}));

import { BadRequestException } from '@nestjs/common';
import { PrismaService } from '../prisma/prisma.service';
import { LeaveRequestsService } from './leave-requests.service';

describe('LeaveRequestsService.review', () => {
  const pendingRequest = {
    id: 'request-1',
    employeeRef: 'employee-1',
    employeeId: 'EMP-001',
    employeeName: 'Karthik Rajan',
    days: 2,
    status: 'Pending',
  };
  const employee = {
    id: 'employee-1',
    employeeId: 'EMP-001',
    leaveBalance: 20,
  };

  it('deducts the approved days atomically from the employee balance', async () => {
    const tx = {
      leaveRequest: {
        updateMany: jest.fn().mockResolvedValue({ count: 1 }),
        findUnique: jest.fn().mockResolvedValue({
          ...pendingRequest,
          status: 'Approved',
        }),
      },
      employee: {
        findUnique: jest.fn().mockResolvedValue(employee),
        updateMany: jest.fn().mockResolvedValue({ count: 1 }),
      },
    };
    const prisma = {
      leaveRequest: { findUnique: jest.fn().mockResolvedValue(pendingRequest) },
      $transaction: jest.fn((callback) => callback(tx)),
    } as unknown as PrismaService;
    const service = new LeaveRequestsService(prisma);

    await service.review('request-1', { status: 'Approved' }, 'Admin');

    expect(tx.employee.updateMany).toHaveBeenCalledWith({
      where: { id: 'employee-1', leaveBalance: { gte: 2 } },
      data: { leaveBalance: { decrement: 2 } },
    });
  });

  it('does not process or deduct a request that was already reviewed', async () => {
    const tx = {
      leaveRequest: {
        updateMany: jest.fn().mockResolvedValue({ count: 0 }),
      },
      employee: {
        findUnique: jest.fn(),
        updateMany: jest.fn(),
      },
    };
    const prisma = {
      leaveRequest: { findUnique: jest.fn().mockResolvedValue(pendingRequest) },
      $transaction: jest.fn((callback) => callback(tx)),
    } as unknown as PrismaService;
    const service = new LeaveRequestsService(prisma);

    await expect(
      service.review('request-1', { status: 'Approved' }, 'Admin'),
    ).rejects.toBeInstanceOf(BadRequestException);
    expect(tx.employee.updateMany).not.toHaveBeenCalled();
  });
});
