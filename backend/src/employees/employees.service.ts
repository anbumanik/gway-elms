import {
  BadRequestException,
  ConflictException,
  Injectable,
  NotFoundException,
  OnModuleInit,
} from '@nestjs/common';
import { randomBytes } from 'node:crypto';
import type { Employee, Prisma } from '@prisma/client';
import * as bcrypt from 'bcrypt';
import type { EmployeeRole } from '../common/interfaces/domain.types';
import { PrismaService } from '../prisma/prisma.service';
import { CreateEmployeeDto } from './dto/create-employee.dto';
import { UpdateEmployeeDto } from './dto/update-employee.dto';

export interface EmployeeQuery {
  search?: string;
  page?: string | number;
  limit?: string | number;
  sortBy?: string;
  sortOrder?: string;
  all?: string;
}

export interface PaginatedEmployeesResult {
  data: EmployeeWithAccountStatus[];
  total: number;
  page: number;
  limit: number;
  totalPages: number;
}

export interface EmployeeWithAccountStatus extends Employee {
  isTemporaryPassword: boolean;
}

export interface PasswordResetRequestSummary {
  id: string;
  name: string;
  email: string;
  requestedAt: Date;
  accountId: string;
}

export interface TemporaryPasswordResult {
  message: string;
  isTemporaryPassword: boolean;
  tempPasswordExpires: Date | null;
}

@Injectable()
export class EmployeesService implements OnModuleInit {
  constructor(private readonly prisma: PrismaService) {}

  private async includeAccountStatus(
    employees: Employee[],
  ): Promise<EmployeeWithAccountStatus[]> {
    if (employees.length === 0) return [];

    const users = await this.prisma.user.findMany({
      where: { email: { in: employees.map((employee) => employee.email) } },
      select: { email: true, isTemporaryPassword: true },
    });
    const temporaryPasswordByEmail = new Map(
      users.map((user) => [user.email.toLowerCase(), user.isTemporaryPassword]),
    );

    return employees.map((employee) => ({
      ...employee,
      isTemporaryPassword:
        temporaryPasswordByEmail.get(employee.email.toLowerCase()) ?? false,
    }));
  }

  private async ensureEmployeeLoginAccount(employee: Employee): Promise<void> {
    const existingUser = await this.prisma.user.findUnique({
      where: { email: employee.email },
    });
    if (existingUser) return;

    const hashedPassword = await bcrypt.hash(employee.phone, 10);
    await this.prisma.user.create({
      data: {
        name: employee.name,
        email: employee.email,
        password: hashedPassword,
        phone: employee.phone,
        department: employee.department,
        designation: employee.designation,
        role: employee.role,
        isActive: employee.status !== 'Inactive',
        isTemporaryPassword: true,
        tempPasswordExpires: new Date(Date.now() + 24 * 60 * 60 * 1000),
      },
    });
  }

  async onModuleInit(): Promise<void> {
    const count = await this.prisma.employee.count();

    if (count === 0) {
      await this.prisma.employee.createMany({
        data: [
          {
            employeeId: 'EMP-001',
            name: 'Karthik Rajan',
            email: 'karthik@elms.com',
            phone: '9876543211',
            department: 'Development',
            designation: 'Software Engineer',
            doj: '2024-03-15',
            leaveBalance: 20,
            status: 'Active',
          },
          {
            employeeId: 'EMP-002',
            name: 'Priya Sharma',
            email: 'priya@elms.com',
            phone: '9876543212',
            department: 'HR',
            designation: 'HR Executive',
            doj: '2023-11-01',
            leaveBalance: 18,
            status: 'Active',
          },
          {
            employeeId: 'EMP-003',
            name: 'Arun Kumar',
            email: 'arun@elms.com',
            phone: '9876543213',
            department: 'Finance',
            designation: 'Accountant',
            doj: '2025-01-10',
            leaveBalance: 22,
            status: 'Active',
          },
        ],
      });
    }

    const employees = await this.prisma.employee.findMany();
    for (const employee of employees) {
      await this.ensureEmployeeLoginAccount(employee);
    }
  }

  async findAll(query: EmployeeQuery = {}): Promise<PaginatedEmployeesResult> {
    const {
      search = '',
      page = 1,
      limit = 5,
      sortBy = 'createdAt',
      sortOrder = 'desc',
      all = 'false',
    } = query;

    const where: Prisma.EmployeeWhereInput = {};

    if (search && search.trim()) {
      const term = search.trim();
      where.OR = [
        { employeeId: { contains: term, mode: 'insensitive' } },
        { name: { contains: term, mode: 'insensitive' } },
        { email: { contains: term, mode: 'insensitive' } },
        { role: { contains: term, mode: 'insensitive' } },
        { department: { contains: term, mode: 'insensitive' } },
        { designation: { contains: term, mode: 'insensitive' } },
        { status: { contains: term, mode: 'insensitive' } },
      ];
    }

    const allowedSortFields = [
      'employeeId',
      'name',
      'email',
      'role',
      'department',
      'designation',
      'doj',
      'leaveBalance',
      'status',
      'createdAt',
    ] as const;

    const sortField = (allowedSortFields as readonly string[]).includes(sortBy)
      ? sortBy
      : 'createdAt';
    const sortDirection: Prisma.SortOrder =
      sortOrder === 'asc' ? 'asc' : 'desc';
    const orderBy: Prisma.EmployeeOrderByWithRelationInput = {
      [sortField]: sortDirection,
    };

    if (all === 'true') {
      const data = await this.prisma.employee.findMany({
        where,
        orderBy,
      });
      const employeesWithAccountStatus = await this.includeAccountStatus(data);
      return {
        data: employeesWithAccountStatus,
        total: employeesWithAccountStatus.length,
        page: 1,
        limit: employeesWithAccountStatus.length || 1,
        totalPages: 1,
      };
    }

    const pageNumber = Math.max(1, Number(page) || 1);
    const pageSize = Math.max(1, Number(limit) || 5);
    const skip = (pageNumber - 1) * pageSize;

    const [data, total] = await Promise.all([
      this.prisma.employee.findMany({
        where,
        orderBy,
        skip,
        take: pageSize,
      }),
      this.prisma.employee.count({ where }),
    ]);
    const employeesWithAccountStatus = await this.includeAccountStatus(data);

    return {
      data: employeesWithAccountStatus,
      total,
      page: pageNumber,
      limit: pageSize,
      totalPages: Math.ceil(total / pageSize) || 1,
    };
  }

  async findOne(id: string): Promise<EmployeeWithAccountStatus> {
    const employee = await this.prisma.employee.findUnique({
      where: { id },
    });
    if (!employee) {
      throw new NotFoundException('Employee not found');
    }
    const [employeeWithAccountStatus] = await this.includeAccountStatus([
      employee,
    ]);
    return employeeWithAccountStatus;
  }

  async findPendingPasswordResetRequests(): Promise<
    PasswordResetRequestSummary[]
  > {
    const requests = await this.prisma.passwordResetRequest.findMany({
      where: { status: 'Pending' },
      orderBy: { requestedAt: 'desc' },
    });
    const employees = await this.prisma.employee.findMany({
      where: {
        email: { in: requests.map((request) => request.email) },
      },
      select: { id: true, email: true },
    });
    const employeeByEmail = new Map(
      employees.map((employee) => [employee.email.toLowerCase(), employee.id]),
    );

    return requests.map((request) => ({
      id: request.id,
      name: request.name,
      email: request.email,
      requestedAt: request.requestedAt,
      accountId:
        employeeByEmail.get(request.email.toLowerCase()) ?? request.userId,
    }));
  }

  async setTemporaryPassword(
    employeeOrUserId: string,
    enabled: boolean,
    reviewerName: string,
  ): Promise<TemporaryPasswordResult> {
    const employee = await this.prisma.employee.findUnique({
      where: { id: employeeOrUserId },
    });

    const user = employee
      ? await this.prisma.user.findUnique({
          where: { email: employee.email },
        })
      : await this.prisma.user.findUnique({
          where: { id: employeeOrUserId },
        });
    if (!user) {
      throw new NotFoundException('Employee login account not found');
    }
    if (!['EMPLOYEE', 'MANAGER'].includes(user.role)) {
      throw new NotFoundException('Employee login account not found');
    }

    if (!enabled && !user.isTemporaryPassword) {
      return {
        message: 'Temporary password is already disabled',
        isTemporaryPassword: user.isTemporaryPassword,
        tempPasswordExpires: user.tempPasswordExpires,
      };
    }

    if (enabled && !user.isActive) {
      throw new BadRequestException(
        'Cannot enable a temporary password for an inactive employee',
      );
    }

    const phone = employee?.phone || user.phone;
    if (enabled && !phone.trim()) {
      throw new BadRequestException(
        'A phone number is required for the temporary password',
      );
    }

    const previousPasswordMatchesPhone =
      !enabled &&
      user.previousPasswordHash !== null &&
      (await bcrypt.compare(phone.trim(), user.previousPasswordHash));
    const password = enabled
      ? await bcrypt.hash(phone.trim(), 10)
      : user.previousPasswordHash && !previousPasswordMatchesPhone
        ? user.previousPasswordHash
        : await bcrypt.hash(randomBytes(32).toString('hex'), 10);
    const previousPasswordHash = enabled
      ? user.isTemporaryPassword
        ? user.previousPasswordHash
        : user.password
      : null;
    const tempPasswordExpires = enabled
      ? new Date(Date.now() + 24 * 60 * 60 * 1000)
      : null;

    return this.prisma.$transaction(async (tx) => {
      const updatedUser = await tx.user.update({
        where: { id: user.id },
        data: {
          password,
          previousPasswordHash,
          isTemporaryPassword: enabled,
          tempPasswordExpires,
        },
      });

      if (enabled) {
        await tx.passwordResetRequest.updateMany({
          where: { userId: user.id, status: 'Pending' },
          data: {
            status: 'Approved',
            reviewedBy: reviewerName,
            reviewedAt: new Date(),
          },
        });
      }

      return {
        message: enabled
          ? 'Temporary phone password enabled for 24 hours'
          : 'Temporary phone password disabled',
        isTemporaryPassword: updatedUser.isTemporaryPassword,
        tempPasswordExpires: updatedUser.tempPasswordExpires,
      };
    });
  }

  async create(createData: CreateEmployeeDto): Promise<Employee> {
    const normalizedEmail = createData.email.trim().toLowerCase();

    const existingEmail = await this.prisma.employee.findUnique({
      where: { email: normalizedEmail },
    });
    if (existingEmail) {
      throw new ConflictException('Employee email already exists');
    }

    let employeeId = createData.employeeId?.trim();
    if (!employeeId) {
      const count = await this.prisma.employee.count();
      employeeId = `EMP-${String(count + 1).padStart(3, '0')}`;
    }

    const existingEmployeeId = await this.prisma.employee.findUnique({
      where: { employeeId },
    });
    if (existingEmployeeId) {
      throw new ConflictException('Employee ID already exists');
    }

    const role: EmployeeRole =
      createData.role === 'MANAGER' ? 'MANAGER' : 'EMPLOYEE';

    const newEmployee = await this.prisma.employee.create({
      data: {
        employeeId,
        name: createData.name.trim(),
        email: normalizedEmail,
        phone: createData.phone.trim(),
        role,
        department: createData.department.trim(),
        designation: createData.designation.trim(),
        doj: createData.doj,
        leaveBalance:
          createData.leaveBalance !== undefined
            ? Number(createData.leaveBalance)
            : 20,
        status: createData.status || 'Active',
      },
    });

    try {
      await this.ensureEmployeeLoginAccount(newEmployee);
    } catch (err) {
      const message = err instanceof Error ? err.message : String(err);
      console.error('Failed to create user account for employee:', message);
    }

    return newEmployee;
  }

  async update(id: string, updateData: UpdateEmployeeDto): Promise<Employee> {
    const employee = await this.prisma.employee.findUnique({
      where: { id },
    });
    if (!employee) {
      throw new NotFoundException('Employee not found');
    }

    const previousEmail = employee.email;
    let nextEmail = employee.email;
    let nextEmployeeId = employee.employeeId;

    if (updateData.email !== undefined) {
      const normalizedEmail = updateData.email.trim().toLowerCase();
      const duplicateEmail = await this.prisma.employee.findFirst({
        where: {
          id: { not: id },
          email: normalizedEmail,
        },
      });
      if (duplicateEmail) {
        throw new ConflictException('Employee email already exists');
      }
      nextEmail = normalizedEmail;
    }

    if (updateData.employeeId !== undefined) {
      const trimmedId = updateData.employeeId.trim();
      const duplicateId = await this.prisma.employee.findFirst({
        where: {
          id: { not: id },
          employeeId: trimmedId,
        },
      });
      if (duplicateId) {
        throw new ConflictException('Employee ID already exists');
      }
      nextEmployeeId = trimmedId;
    }

    const nextRole: EmployeeRole =
      updateData.role !== undefined
        ? updateData.role === 'MANAGER'
          ? 'MANAGER'
          : 'EMPLOYEE'
        : (employee.role as EmployeeRole);

    return this.prisma.$transaction(async (tx) => {
      const updatedEmployee = await tx.employee.update({
        where: { id },
        data: {
          employeeId: nextEmployeeId,
          email: nextEmail,
          name:
            updateData.name !== undefined
              ? updateData.name.trim()
              : employee.name,
          phone:
            updateData.phone !== undefined
              ? updateData.phone.trim()
              : employee.phone,
          role: nextRole,
          department:
            updateData.department !== undefined
              ? updateData.department.trim()
              : employee.department,
          designation:
            updateData.designation !== undefined
              ? updateData.designation.trim()
              : employee.designation,
          doj: updateData.doj !== undefined ? updateData.doj : employee.doj,
          leaveBalance:
            updateData.leaveBalance !== undefined
              ? Number(updateData.leaveBalance)
              : employee.leaveBalance,
          status:
            updateData.status !== undefined
              ? updateData.status
              : employee.status,
        },
      });

      await tx.user.updateMany({
        where: { email: previousEmail },
        data: {
          name: updatedEmployee.name,
          phone: updatedEmployee.phone,
          role: updatedEmployee.role,
          department: updatedEmployee.department,
          designation: updatedEmployee.designation,
          email: updatedEmployee.email,
          isActive: updatedEmployee.status !== 'Inactive',
        },
      });

      return updatedEmployee;
    });
  }

  async remove(id: string): Promise<{ message: string }> {
    const existing = await this.prisma.employee.findUnique({
      where: { id },
    });
    if (!existing) {
      throw new NotFoundException('Employee not found');
    }

    await this.prisma.employee.delete({
      where: { id },
    });

    if (existing.email) {
      try {
        await this.prisma.user.deleteMany({
          where: { email: existing.email },
        });
      } catch (err) {
        const message = err instanceof Error ? err.message : String(err);
        console.error(
          'Failed to remove user account on employee delete:',
          message,
        );
      }
    }

    return { message: 'Employee deleted successfully' };
  }
}
