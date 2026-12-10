import { Injectable, ConflictException, NotFoundException } from '@nestjs/common';

@Injectable()
export class DepartmentsService {
  constructor(departmentModel) {
    this.departmentModel = departmentModel;
  }

  // INITIALIZE DEFAULT DEPARTMENTS
  
  async onModuleInit() {
    const count = await this.departmentModel.countDocuments();

    if (count === 0) {
      await this.departmentModel.insertMany([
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
      ]);
    }
  }

  async findAll() {
    return this.departmentModel.find().sort({ createdAt: -1 });
  }

  async findOne(id) {
    const department = await this.departmentModel.findById(id);
    if (!department) {
      throw new NotFoundException('Department not found');
    }
    return department;
  }

  async create(createData) {
    const existing = await this.departmentModel.findOne({
      name: { $regex: `^${createData.name.trim()}$`, $options: 'i' },
    });

    if (existing) {
      throw new ConflictException('Department name already exists');
    }

    const count = await this.departmentModel.countDocuments();
    const departmentCode =
      createData.departmentCode ||
      `DEPT-${String(count + 1).padStart(3, '0')}`;

    return this.departmentModel.create({
      departmentCode,
      name: createData.name.trim(),
      description: createData.description.trim(),
      status: createData.status || 'Active',
    });
  }

  async update(id, updateData) {
    const department = await this.departmentModel.findById(id);
    if (!department) {
      throw new NotFoundException('Department not found');
    }

    if (updateData.name !== undefined) {
      const trimmedName = updateData.name.trim();
      const duplicate = await this.departmentModel.findOne({
        _id: { $ne: id },
        name: { $regex: `^${trimmedName}$`, $options: 'i' },
      });
      if (duplicate) {
        throw new ConflictException('Department name already exists');
      }
      department.name = trimmedName;
    }

    if (updateData.description !== undefined) {
      department.description = updateData.description.trim();
    }

    if (updateData.status !== undefined) {
      department.status = updateData.status;
    }

    return department.save();
  }

  async remove(id) {
    const deleted = await this.departmentModel.findByIdAndDelete(id);
    if (!deleted) {
      throw new NotFoundException('Department not found');
    }
    return { message: 'Department deleted successfully' };
  }
}
