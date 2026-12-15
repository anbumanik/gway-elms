jest.mock('@nestjs/common', () => ({
  BadRequestException: class BadRequestException extends Error {},
  ConflictException: class ConflictException extends Error {},
  Injectable: () => () => undefined,
  NotFoundException: class NotFoundException extends Error {},
}));
jest.mock('bcrypt', () => ({
  compare: jest.fn().mockResolvedValue(false),
  hash: jest.fn().mockResolvedValue('hashed-phone'),
}));
jest.mock('../prisma/prisma.service', () => ({
  PrismaService: class PrismaService {},
}));

import { PrismaService } from '../prisma/prisma.service';
import { EmployeesService } from './employees.service';

describe('EmployeesService.update', () => {
  it('disables the linked login when an employee is made inactive', async () => {
    const employee = {
      id: 'employee-1',
      employeeId: 'EMP-001',
      name: 'Karthik Rajan',
      email: 'karthik@elms.com',
      phone: '9876543211',
      role: 'EMPLOYEE',
      department: 'Development',
      designation: 'Software Engineer',
      doj: '2024-03-15',
      leaveBalance: 20,
      status: 'Active',
    };
    const tx = {
      employee: {
        update: jest.fn().mockResolvedValue({
          ...employee,
          status: 'Inactive',
        }),
      },
      user: { updateMany: jest.fn().mockResolvedValue({ count: 1 }) },
    };
    const prisma = {
      employee: { findUnique: jest.fn().mockResolvedValue(employee) },
      $transaction: jest.fn((callback) => callback(tx)),
    } as unknown as PrismaService;
    const service = new EmployeesService(prisma);

    await service.update('employee-1', { status: 'Inactive' });

    expect(tx.user.updateMany).toHaveBeenCalledWith({
      where: { email: 'karthik@elms.com' },
      data: expect.objectContaining({ isActive: false }),
    });
  });
});

describe('EmployeesService.setTemporaryPassword', () => {
  const employee = {
    id: 'employee-1',
    employeeId: 'EMP-001',
    name: 'Karthik Rajan',
    email: 'karthik@elms.com',
    phone: '9876543211',
    role: 'EMPLOYEE',
    department: 'Development',
    designation: 'Software Engineer',
    doj: '2024-03-15',
    leaveBalance: 20,
    status: 'Active',
  };

  it('sets the phone as a temporary password and saves the previous hash', async () => {
    const user = {
      id: 'user-1',
      email: employee.email,
      role: 'EMPLOYEE',
      phone: employee.phone,
      password: 'existing-password-hash',
      previousPasswordHash: null,
      isActive: true,
      isTemporaryPassword: false,
      tempPasswordExpires: null,
    };
    const tx = {
      user: {
        update: jest
          .fn()
          .mockImplementation((args: { data: Record<string, unknown> }) =>
            Promise.resolve({ ...user, ...args.data }),
          ),
      },
      passwordResetRequest: {
        updateMany: jest.fn().mockResolvedValue({ count: 1 }),
      },
    };
    const prisma = {
      employee: { findUnique: jest.fn().mockResolvedValue(employee) },
      user: { findUnique: jest.fn().mockResolvedValue(user) },
      $transaction: jest.fn((callback) => callback(tx)),
    } as unknown as PrismaService;
    const service = new EmployeesService(prisma);

    await service.setTemporaryPassword('employee-1', true, 'Admin');

    expect(tx.user.update).toHaveBeenCalledWith(
      expect.objectContaining({
        data: expect.objectContaining({
          password: 'hashed-phone',
          previousPasswordHash: 'existing-password-hash',
          isTemporaryPassword: true,
          tempPasswordExpires: expect.any(Date),
        }),
      }),
    );
    expect(tx.passwordResetRequest.updateMany).toHaveBeenCalledWith(
      expect.objectContaining({
        where: { userId: 'user-1', status: 'Pending' },
        data: expect.objectContaining({
          status: 'Approved',
          reviewedBy: 'Admin',
        }),
      }),
    );
  });

  it('restores the previous password when temporary access is disabled', async () => {
    const user = {
      id: 'user-1',
      email: employee.email,
      role: 'EMPLOYEE',
      phone: employee.phone,
      password: 'hashed-phone',
      previousPasswordHash: 'existing-password-hash',
      isActive: true,
      isTemporaryPassword: true,
      tempPasswordExpires: new Date(),
    };
    const tx = {
      user: {
        update: jest
          .fn()
          .mockImplementation((args: { data: Record<string, unknown> }) =>
            Promise.resolve({ ...user, ...args.data }),
          ),
      },
      passwordResetRequest: { updateMany: jest.fn() },
    };
    const prisma = {
      employee: { findUnique: jest.fn().mockResolvedValue(employee) },
      user: { findUnique: jest.fn().mockResolvedValue(user) },
      $transaction: jest.fn((callback) => callback(tx)),
    } as unknown as PrismaService;
    const service = new EmployeesService(prisma);

    await service.setTemporaryPassword('employee-1', false, 'Admin');

    expect(tx.user.update).toHaveBeenCalledWith({
      where: { id: 'user-1' },
      data: {
        password: 'existing-password-hash',
        previousPasswordHash: null,
        isTemporaryPassword: false,
        tempPasswordExpires: null,
      },
    });
  });
});
