jest.mock('@nestjs/common', () => ({
  ConflictException: class ConflictException extends Error {},
  Injectable: () => () => undefined,
  NotFoundException: class NotFoundException extends Error {},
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
