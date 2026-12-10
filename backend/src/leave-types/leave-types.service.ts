import {
  ConflictException,
  Injectable,
  NotFoundException,
  OnModuleInit,
} from '@nestjs/common';
import { InjectModel } from '@nestjs/mongoose';
import { Model } from 'mongoose';
import { CreateLeaveTypeDto } from './dto/create-leave-type.dto';
import { UpdateLeaveTypeDto } from './dto/update-leave-type.dto';
import { LeaveTypeDocument } from './schemas/leave-type.schema';

@Injectable()
export class LeaveTypesService implements OnModuleInit {
  constructor(
    @InjectModel('LeaveType')
    private readonly leaveTypeModel: Model<LeaveTypeDocument>,
  ) {}

  async onModuleInit(): Promise<void> {
    const count = await this.leaveTypeModel.countDocuments();

    if (count === 0) {
      await this.leaveTypeModel.insertMany([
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
      ]);
    }
  }

  async findAll(): Promise<LeaveTypeDocument[]> {
    return this.leaveTypeModel.find().sort({ createdAt: -1 });
  }

  async findOne(id: string): Promise<LeaveTypeDocument> {
    const leaveType = await this.leaveTypeModel.findById(id);
    if (!leaveType) {
      throw new NotFoundException('Leave type not found');
    }
    return leaveType;
  }

  async create(createData: CreateLeaveTypeDto): Promise<LeaveTypeDocument> {
    const existing = await this.leaveTypeModel.findOne({
      name: { $regex: `^${createData.name.trim()}$`, $options: 'i' },
    });

    if (existing) {
      throw new ConflictException('Leave type already exists');
    }

    return this.leaveTypeModel.create({
      name: createData.name.trim(),
      maxDays: Number(createData.maxDays),
      description: createData.description.trim(),
      status: createData.status || 'Active',
    });
  }

  async update(
    id: string,
    updateData: UpdateLeaveTypeDto,
  ): Promise<LeaveTypeDocument> {
    const leaveType = await this.leaveTypeModel.findById(id);
    if (!leaveType) {
      throw new NotFoundException('Leave type not found');
    }

    if (updateData.name !== undefined) {
      const trimmedName = updateData.name.trim();
      const duplicate = await this.leaveTypeModel.findOne({
        _id: { $ne: id },
        name: { $regex: `^${trimmedName}$`, $options: 'i' },
      });
      if (duplicate) {
        throw new ConflictException('Leave type already exists');
      }
      leaveType.name = trimmedName;
    }

    if (updateData.maxDays !== undefined) {
      leaveType.maxDays = Number(updateData.maxDays);
    }

    if (updateData.description !== undefined) {
      leaveType.description = updateData.description.trim();
    }

    if (updateData.status !== undefined) {
      leaveType.status = updateData.status;
    }

    return leaveType.save();
  }

  async remove(id: string): Promise<{ message: string }> {
    const deleted = await this.leaveTypeModel.findByIdAndDelete(id);
    if (!deleted) {
      throw new NotFoundException('Leave type not found');
    }
    return { message: 'Leave type deleted successfully' };
  }
}
