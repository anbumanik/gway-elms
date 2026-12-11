import {
  ConflictException,
  Injectable,
  NotFoundException,
  OnModuleInit,
} from '@nestjs/common';
import type { Department } from '@prisma/client';
import { PrismaService } from '../prisma/prisma.service';
import { CreateDepartmentDto } from './dto/create-department.dto';
import { UpdateDepartmentDto } from './dto/update-department.dto';

@Injectable()
export class DepartmentsService implements OnModuleInit {
  constructor(private readonly prisma: PrismaService) {}

  async onModuleInit(): Promise<void> {
    const count = await this.prisma.department.count();

    if (count === 0) {
      await this.prisma.department.createMany({
        data: [
          {
            departmentCode: 'DEPT-001',
            name: 'Development',
            description: 'Software engineering and product development',
            status: 'Active',
          },
          {
            departmentCode: 'DEPT-002',
            name: 'HR',
            description: 'Human resources and employee relations',
            status: 'Active',
          },
          {
            departmentCode: 'DEPT-003',
            name: 'Marketing',
            description: 'Brand marketing and growth campaigns',
            status: 'Active',
          },
          {
            departmentCode: 'DEPT-004',
            name: 'Finance',
            description: 'Accounting, payroll, and financial planning',
            status: 'Active',
          },
        ],
      });
    }
  }

  async findAll(): Promise<Department[]> {
    return this.prisma.department.findMany({
      orderBy: { createdAt: 'desc' },
    });
  }

  async findOne(id: string): Promise<Department> {
    const department = await this.prisma.department.findUnique({
      where: { id },
    });
    if (!department) {
      throw new NotFoundException('Department not found');
    }
    return department;
  }

  async create(createData: CreateDepartmentDto): Promise<Department> {
    const trimmedName = createData.name.trim();
    const existing = await this.prisma.department.findFirst({
      where: {
        name: { equals: trimmedName, mode: 'insensitive' },
      },
    });

    if (existing) {
      throw new ConflictException('Department name already exists');
    }

    const count = await this.prisma.department.count();
    const departmentCode =
      createData.departmentCode?.trim() ||
      `DEPT-${String(count + 1).padStart(3, '0')}`;

    return this.prisma.department.create({
      data: {
        departmentCode,
        name: trimmedName,
        description: createData.description.trim(),
        status: createData.status || 'Active',
      },
    });
  }

  async update(
    id: string,
    updateData: UpdateDepartmentDto,
  ): Promise<Department> {
    const department = await this.prisma.department.findUnique({
      where: { id },
    });
    if (!department) {
      throw new NotFoundException('Department not found');
    }

    let nextName = department.name;
    if (updateData.name !== undefined) {
      const trimmedName = updateData.name.trim();
      const duplicate = await this.prisma.department.findFirst({
        where: {
          id: { not: id },
          name: { equals: trimmedName, mode: 'insensitive' },
        },
      });
      if (duplicate) {
        throw new ConflictException('Department name already exists');
      }
      nextName = trimmedName;
    }

    return this.prisma.department.update({
      where: { id },
      data: {
        name: nextName,
        description:
          updateData.description !== undefined
            ? updateData.description.trim()
            : department.description,
        status:
          updateData.status !== undefined
            ? updateData.status
            : department.status,
      },
    });
  }

  async remove(id: string): Promise<{ message: string }> {
    const existing = await this.prisma.department.findUnique({
      where: { id },
    });
    if (!existing) {
      throw new NotFoundException('Department not found');
    }

    await this.prisma.department.delete({
      where: { id },
    });
    return { message: 'Department deleted successfully' };
  }
}
