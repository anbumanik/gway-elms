import {
  ConflictException,
  Injectable,
  NotFoundException,
  OnModuleInit,
} from '@nestjs/common';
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
  data: Employee[];
  total: number;
  page: number;
  limit: number;
  totalPages: number;
}

@Injectable()
export class EmployeesService implements OnModuleInit {
  constructor(private readonly prisma: PrismaService) {}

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
      return {
        data,
        total: data.length,
        page: 1,
        limit: data.length || 1,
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

    return {
      data,
      total,
      page: pageNumber,
      limit: pageSize,
      totalPages: Math.ceil(total / pageSize) || 1,
    };
  }

  async findOne(id: string): Promise<Employee> {
    const employee = await this.prisma.employee.findUnique({
      where: { id },
    });
    if (!employee) {
      throw new NotFoundException('Employee not found');
    }
    return employee;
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
      const existingUser = await this.prisma.user.findUnique({
        where: { email: normalizedEmail },
      });

      if (!existingUser) {
        const phoneAsPassword = createData.phone.trim();
        const hashedPassword = await bcrypt.hash(phoneAsPassword, 10);
        const expiresIn24Hours = new Date(Date.now() + 24 * 60 * 60 * 1000);

        await this.prisma.user.create({
          data: {
            name: createData.name.trim(),
            email: normalizedEmail,
            password: hashedPassword,
            phone: createData.phone.trim(),
            department: createData.department.trim(),
            designation: createData.designation.trim(),
            role,
            isActive: newEmployee.status !== 'Inactive',
            isTemporaryPassword: true,
            tempPasswordExpires: expiresIn24Hours,
          },
        });
      }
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
