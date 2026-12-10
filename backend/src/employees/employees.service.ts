import {
  ConflictException,
  Injectable,
  NotFoundException,
  OnModuleInit,
} from '@nestjs/common';
import { InjectModel } from '@nestjs/mongoose';
import * as bcrypt from 'bcrypt';
import { Model, QueryFilter } from 'mongoose';
import { UserDocument } from '../auth/schemas/user.schema';
import { CreateEmployeeDto } from './dto/create-employee.dto';
import { UpdateEmployeeDto } from './dto/update-employee.dto';
import { Employee, EmployeeDocument, EmployeeRole } from './schemas/employee.schema';

export interface EmployeeQuery {
  search?: string;
  page?: string | number;
  limit?: string | number;
  sortBy?: string;
  sortOrder?: string;
  all?: string;
}

export interface PaginatedEmployeesResult {
  data: EmployeeDocument[];
  total: number;
  page: number;
  limit: number;
  totalPages: number;
}

@Injectable()
export class EmployeesService implements OnModuleInit {
  constructor(
    @InjectModel('Employee')
    private readonly employeeModel: Model<EmployeeDocument>,
    @InjectModel('User')
    private readonly userModel: Model<UserDocument>,
  ) {}

  async onModuleInit(): Promise<void> {
    const count = await this.employeeModel.countDocuments();

    if (count === 0) {
      await this.employeeModel.insertMany([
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
      ]);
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

    const filter: QueryFilter<Employee> = {};

    if (search && search.trim()) {
      const searchRegex = new RegExp(search.trim(), 'i');
      filter.$or = [
        { employeeId: searchRegex },
        { name: searchRegex },
        { email: searchRegex },
        { role: searchRegex },
        { department: searchRegex },
        { designation: searchRegex },
        { status: searchRegex },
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
    ];

    const sortField = allowedSortFields.includes(sortBy) ? sortBy : 'createdAt';
    const sortDirection: 1 | -1 = sortOrder === 'asc' ? 1 : -1;

    if (all === 'true') {
      const data = await this.employeeModel
        .find(filter)
        .sort({ [sortField]: sortDirection });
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
      this.employeeModel
        .find(filter)
        .sort({ [sortField]: sortDirection })
        .skip(skip)
        .limit(pageSize),
      this.employeeModel.countDocuments(filter),
    ]);

    return {
      data,
      total,
      page: pageNumber,
      limit: pageSize,
      totalPages: Math.ceil(total / pageSize) || 1,
    };
  }

  async findOne(id: string): Promise<EmployeeDocument> {
    const employee = await this.employeeModel.findById(id);
    if (!employee) {
      throw new NotFoundException('Employee not found');
    }
    return employee;
  }

  async create(createData: CreateEmployeeDto): Promise<EmployeeDocument> {
    const normalizedEmail = createData.email.trim().toLowerCase();

    const existingEmail = await this.employeeModel.findOne({
      email: normalizedEmail,
    });
    if (existingEmail) {
      throw new ConflictException('Employee email already exists');
    }

    let employeeId = createData.employeeId?.trim();
    if (!employeeId) {
      const count = await this.employeeModel.countDocuments();
      employeeId = `EMP-${String(count + 1).padStart(3, '0')}`;
    }

    const existingEmployeeId = await this.employeeModel.findOne({ employeeId });
    if (existingEmployeeId) {
      throw new ConflictException('Employee ID already exists');
    }

    const role: EmployeeRole =
      createData.role === 'MANAGER' ? 'MANAGER' : 'EMPLOYEE';

    const newEmployee = await this.employeeModel.create({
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
    });

    if (this.userModel) {
      try {
        const existingUser = await this.userModel.findOne({
          email: normalizedEmail,
        });

        if (!existingUser) {
          const phoneAsPassword = createData.phone.trim();
          const hashedPassword = await bcrypt.hash(phoneAsPassword, 10);
          const expiresIn24Hours = new Date(Date.now() + 24 * 60 * 60 * 1000);

          await this.userModel.create({
            name: createData.name.trim(),
            email: normalizedEmail,
            password: hashedPassword,
            phone: createData.phone.trim(),
            department: createData.department.trim(),
            designation: createData.designation.trim(),
            role,
            isActive: true,
            isTemporaryPassword: true,
            tempPasswordExpires: expiresIn24Hours,
          });
        }
      } catch (err) {
        const message = err instanceof Error ? err.message : String(err);
        console.error('Failed to create user account for employee:', message);
      }
    }

    return newEmployee;
  }

  async update(
    id: string,
    updateData: UpdateEmployeeDto,
  ): Promise<EmployeeDocument> {
    const employee = await this.employeeModel.findById(id);
    if (!employee) {
      throw new NotFoundException('Employee not found');
    }

    const previousEmail = employee.email;

    if (updateData.email !== undefined) {
      const normalizedEmail = updateData.email.trim().toLowerCase();
      const duplicateEmail = await this.employeeModel.findOne({
        _id: { $ne: id },
        email: normalizedEmail,
      });
      if (duplicateEmail) {
        throw new ConflictException('Employee email already exists');
      }
      employee.email = normalizedEmail;
    }

    if (updateData.employeeId !== undefined) {
      const trimmedId = updateData.employeeId.trim();
      const duplicateId = await this.employeeModel.findOne({
        _id: { $ne: id },
        employeeId: trimmedId,
      });
      if (duplicateId) {
        throw new ConflictException('Employee ID already exists');
      }
      employee.employeeId = trimmedId;
    }

    if (updateData.name !== undefined) employee.name = updateData.name.trim();
    if (updateData.phone !== undefined) employee.phone = updateData.phone.trim();
    if (updateData.role !== undefined) {
      employee.role = updateData.role === 'MANAGER' ? 'MANAGER' : 'EMPLOYEE';
    }
    if (updateData.department !== undefined)
      employee.department = updateData.department.trim();
    if (updateData.designation !== undefined)
      employee.designation = updateData.designation.trim();
    if (updateData.doj !== undefined) employee.doj = updateData.doj;
    if (updateData.leaveBalance !== undefined) {
      employee.leaveBalance = Number(updateData.leaveBalance);
    }
    if (updateData.status !== undefined) employee.status = updateData.status;

    await employee.save();

    if (this.userModel) {
      try {
        const fieldsToSync: Partial<Employee> = {};
        if (employee.name) fieldsToSync.name = employee.name;
        if (employee.phone) fieldsToSync.phone = employee.phone;
        if (employee.role) fieldsToSync.role = employee.role;
        if (employee.department) fieldsToSync.department = employee.department;
        if (employee.designation) fieldsToSync.designation = employee.designation;
        if (employee.email) fieldsToSync.email = employee.email;

        await this.userModel.updateOne(
          { email: previousEmail },
          { $set: fieldsToSync },
        );
      } catch (err) {
        const message = err instanceof Error ? err.message : String(err);
        console.error('Failed to sync employee update to user:', message);
      }
    }

    return employee;
  }

  async remove(id: string): Promise<{ message: string }> {
    const deleted = await this.employeeModel.findByIdAndDelete(id);
    if (!deleted) {
      throw new NotFoundException('Employee not found');
    }

    if (this.userModel && deleted.email) {
      try {
        await this.userModel.deleteOne({ email: deleted.email });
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
