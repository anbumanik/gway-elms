import {
  ConflictException,
  Injectable,
  NotFoundException,
  OnModuleInit,
} from '@nestjs/common';
import type { LeaveType } from '@prisma/client';
import { PrismaService } from '../prisma/prisma.service';
import { CreateLeaveTypeDto } from './dto/create-leave-type.dto';
import { UpdateLeaveTypeDto } from './dto/update-leave-type.dto';

@Injectable()
export class LeaveTypesService implements OnModuleInit {
  constructor(private readonly prisma: PrismaService) {}

  async onModuleInit(): Promise<void> {
    const count = await this.prisma.leaveType.count();

    if (count === 0) {
      await this.prisma.leaveType.createMany({
        data: [
          {
            name: 'Casual',
            maxDays: 12,
            description: 'Leave for personal work or urgent matters',
            status: 'Active',
          },
          {
            name: 'Sick',
            maxDays: 10,
            description: 'Medical leave for illness or health recovery',
            status: 'Active',
          },
          {
            name: 'Earned',
            maxDays: 15,
            description: 'Paid vacation leave earned by service duration',
            status: 'Active',
          },
          {
            name: 'Maternity',
            maxDays: 90,
            description: 'Maternity leave for expecting mothers',
            status: 'Active',
          },
        ],
      });
    }
  }

  async findAll(): Promise<LeaveType[]> {
    return this.prisma.leaveType.findMany({
      orderBy: { createdAt: 'desc' },
    });
  }

  async findOne(id: string): Promise<LeaveType> {
    const leaveType = await this.prisma.leaveType.findUnique({
      where: { id },
    });
    if (!leaveType) {
      throw new NotFoundException('Leave type not found');
    }
    return leaveType;
  }

  async create(createData: CreateLeaveTypeDto): Promise<LeaveType> {
    const trimmedName = createData.name.trim();
    const existing = await this.prisma.leaveType.findFirst({
      where: {
        name: { equals: trimmedName, mode: 'insensitive' },
      },
    });

    if (existing) {
      throw new ConflictException('Leave type already exists');
    }

    return this.prisma.leaveType.create({
      data: {
        name: trimmedName,
        maxDays: Number(createData.maxDays),
        description: createData.description.trim(),
        status: createData.status || 'Active',
      },
    });
  }

  async update(
    id: string,
    updateData: UpdateLeaveTypeDto,
  ): Promise<LeaveType> {
    const leaveType = await this.prisma.leaveType.findUnique({
      where: { id },
    });
    if (!leaveType) {
      throw new NotFoundException('Leave type not found');
    }

    let nextName = leaveType.name;
    if (updateData.name !== undefined) {
      const trimmedName = updateData.name.trim();
      const duplicate = await this.prisma.leaveType.findFirst({
        where: {
          id: { not: id },
          name: { equals: trimmedName, mode: 'insensitive' },
        },
      });
      if (duplicate) {
        throw new ConflictException('Leave type already exists');
      }
      nextName = trimmedName;
    }

    return this.prisma.leaveType.update({
      where: { id },
      data: {
        name: nextName,
        maxDays:
          updateData.maxDays !== undefined
            ? Number(updateData.maxDays)
            : leaveType.maxDays,
        description:
          updateData.description !== undefined
            ? updateData.description.trim()
            : leaveType.description,
        status:
          updateData.status !== undefined
            ? updateData.status
            : leaveType.status,
      },
    });
  }

  async remove(id: string): Promise<{ message: string }> {
    const existing = await this.prisma.leaveType.findUnique({
      where: { id },
    });
    if (!existing) {
      throw new NotFoundException('Leave type not found');
    }

    await this.prisma.leaveType.delete({
      where: { id },
    });
    return { message: 'Leave type deleted successfully' };
  }
}
