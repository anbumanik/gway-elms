import {
  BadRequestException,
  ForbiddenException,
  Injectable,
  NotFoundException,
} from '@nestjs/common';
import { InjectModel } from '@nestjs/mongoose';
import { Model, QueryFilter, Types } from 'mongoose';
import { AuthenticatedUser } from '../common/interfaces/auth.interface';
import { EmployeeDocument } from '../employees/schemas/employee.schema';
import { CreateLeaveRequestDto } from './dto/create-leave-request.dto';
import { ReviewLeaveRequestDto } from './dto/review-leave-request.dto';
import { UpdateLeaveRequestDto } from './dto/update-leave-request.dto';
import {
  LeaveRequest,
  LeaveRequestDocument,
} from './schemas/leave-request.schema';

export interface LeaveRequestPlain extends LeaveRequest {
  _id: Types.ObjectId;
}

export interface EnrichedLeaveRequest extends LeaveRequestPlain {
  id: Types.ObjectId;
  leaveBalance: number;
  department: string;
  designation: string;
}

@Injectable()
export class LeaveRequestsService {
  constructor(
    @InjectModel('LeaveRequest')
    private readonly leaveRequestModel: Model<LeaveRequestDocument>,
    @InjectModel('Employee')
    private readonly employeeModel: Model<EmployeeDocument>,
  ) {}

  calculateDays(fromDate: string, toDate: string): number {
    const start = new Date(`${fromDate}T00:00:00Z`);
    const end = new Date(`${toDate}T00:00:00Z`);

    if (Number.isNaN(start.getTime()) || Number.isNaN(end.getTime())) {
      throw new BadRequestException('Invalid date format');
    }

    if (end < start) {
      throw new BadRequestException('To date must be on or after from date');
    }

    const diffTime = end.getTime() - start.getTime();
    return Math.floor(diffTime / (1000 * 60 * 60 * 24)) + 1;
  }

  async enrichWithEmployeeData(
    requests: LeaveRequestPlain[],
  ): Promise<EnrichedLeaveRequest[]> {
    const employees = await this.employeeModel.find({}).lean();
    const empByRef = new Map(employees.map((e) => [String(e._id), e]));
    const empById = new Map(employees.map((e) => [e.employeeId, e]));
    const empByName = new Map(
      employees.map((e) => [e.name.toLowerCase().trim(), e]),
    );

    return requests.map((req) => {
      let emp = null;
      if (req.employeeRef && empByRef.has(String(req.employeeRef))) {
        emp = empByRef.get(String(req.employeeRef)) || null;
      } else if (req.employeeId && empById.has(req.employeeId)) {
        emp = empById.get(req.employeeId) || null;
      } else if (
        req.employeeName &&
        empByName.has(req.employeeName.toLowerCase().trim())
      ) {
        emp = empByName.get(req.employeeName.toLowerCase().trim()) || null;
      }

      return {
        ...req,
        id: req._id,
        leaveBalance: emp ? emp.leaveBalance : 20,
        employeeId: emp ? emp.employeeId : req.employeeId || '',
        department: emp?.department || '',
        designation: emp?.designation || '',
      };
    });
  }

  async findAll(user?: AuthenticatedUser): Promise<EnrichedLeaveRequest[]> {
    const filter: QueryFilter<LeaveRequest> =
      user?.role === 'EMPLOYEE' ? { userId: user.userId } : {};
    const requests = await this.leaveRequestModel
      .find(filter)
      .sort({ createdAt: -1 })
      .lean();
    return this.enrichWithEmployeeData(requests as LeaveRequestPlain[]);
  }

  async findHistory(user?: AuthenticatedUser): Promise<EnrichedLeaveRequest[]> {
    const filter: QueryFilter<LeaveRequest> = {
      status: { $in: ['Approved', 'Rejected', 'Cancelled'] },
    };
    if (user?.role === 'EMPLOYEE') {
      filter.userId = user.userId;
    }
    const requests = await this.leaveRequestModel
      .find(filter)
      .sort({ updatedAt: -1 })
      .lean();
    return this.enrichWithEmployeeData(requests as LeaveRequestPlain[]);
  }

  async findOne(id: string): Promise<EnrichedLeaveRequest> {
    const leaveRequest = await this.leaveRequestModel.findById(id).lean();
    if (!leaveRequest) {
      throw new NotFoundException('Leave request not found');
    }
    const [enriched] = await this.enrichWithEmployeeData([
      leaveRequest as LeaveRequestPlain,
    ]);
    return enriched;
  }

  async create(
    createData: CreateLeaveRequestDto,
    user?: AuthenticatedUser,
  ): Promise<LeaveRequestDocument> {
    const days = this.calculateDays(createData.fromDate, createData.toDate);

    let employee: EmployeeDocument | null = null;
    if (createData.employeeRef) {
      employee = await this.employeeModel.findById(createData.employeeRef);
    }
    if (!employee && createData.employeeId) {
      employee = await this.employeeModel.findOne({
        employeeId: createData.employeeId,
      });
    }
    if (!employee && user?.email) {
      employee = await this.employeeModel.findOne({
        email: user.email.toLowerCase(),
      });
    }
    if (!employee && createData.employeeName) {
      employee = await this.employeeModel.findOne({
        name: new RegExp(`^${createData.employeeName.trim()}$`, 'i'),
      });
    }

    const employeeRef = employee?._id || createData.employeeRef || null;
    const employeeId = employee?.employeeId || createData.employeeId || '';

    return this.leaveRequestModel.create({
      userId: user?.userId || null,
      employeeRef,
      employeeId,
      employeeName: createData.employeeName.trim(),
      leaveType: createData.leaveType.trim(),
      fromDate: createData.fromDate,
      toDate: createData.toDate,
      days,
      reason: createData.reason.trim(),
      status: 'Pending',
      comments: '',
    });
  }

  async update(
    id: string,
    updateData: UpdateLeaveRequestDto,
  ): Promise<LeaveRequestDocument> {
    const leaveRequest = await this.leaveRequestModel.findById(id);
    if (!leaveRequest) {
      throw new NotFoundException('Leave request not found');
    }

    if (leaveRequest.status !== 'Pending') {
      throw new BadRequestException(
        'Only pending leave requests can be edited',
      );
    }

    const nextFromDate = updateData.fromDate || leaveRequest.fromDate;
    const nextToDate = updateData.toDate || leaveRequest.toDate;
    const days = this.calculateDays(nextFromDate, nextToDate);

    if (updateData.employeeRef !== undefined) {
      leaveRequest.employeeRef = updateData.employeeRef
        ? new Types.ObjectId(updateData.employeeRef)
        : null;
    }
    if (updateData.employeeId !== undefined) {
      leaveRequest.employeeId = updateData.employeeId;
    }
    if (updateData.employeeName !== undefined) {
      leaveRequest.employeeName = updateData.employeeName.trim();
    }
    if (updateData.leaveType !== undefined) {
      leaveRequest.leaveType = updateData.leaveType.trim();
    }
    if (updateData.reason !== undefined) {
      leaveRequest.reason = updateData.reason.trim();
    }

    leaveRequest.fromDate = nextFromDate;
    leaveRequest.toDate = nextToDate;
    leaveRequest.days = days;

    return leaveRequest.save();
  }

  async cancel(
    id: string,
    user?: AuthenticatedUser,
  ): Promise<LeaveRequestDocument> {
    const leaveRequest = await this.leaveRequestModel.findById(id);
    if (!leaveRequest) {
      throw new NotFoundException('Leave request not found');
    }

    if (leaveRequest.status !== 'Pending') {
      throw new BadRequestException(
        'Only pending leave requests can be cancelled',
      );
    }

    if (user && user.role !== 'EMPLOYEE') {
      throw new ForbiddenException(
        'Only the employee who applied can cancel this leave request',
      );
    }

    if (
      user &&
      leaveRequest.userId &&
      String(leaveRequest.userId) !== String(user.userId)
    ) {
      throw new ForbiddenException(
        'You can only cancel your own leave requests',
      );
    }

    leaveRequest.status = 'Cancelled';
    return leaveRequest.save();
  }

  async review(
    id: string,
    reviewData: ReviewLeaveRequestDto,
    reviewerName = 'Admin',
  ): Promise<LeaveRequestDocument> {
    const leaveRequest = await this.leaveRequestModel.findById(id);
    if (!leaveRequest) {
      throw new NotFoundException('Leave request not found');
    }

    if (leaveRequest.status !== 'Pending') {
      throw new BadRequestException(
        'This leave request has already been processed',
      );
    }

    leaveRequest.status = reviewData.status;
    leaveRequest.comments = (reviewData.comments || '').trim();
    leaveRequest.reviewedBy = reviewerName;
    leaveRequest.reviewedAt = new Date();

    if (reviewData.status === 'Approved') {
      let employee: EmployeeDocument | null = null;

      if (leaveRequest.employeeRef) {
        employee = await this.employeeModel.findById(leaveRequest.employeeRef);
      }
      if (!employee && leaveRequest.employeeId) {
        employee = await this.employeeModel.findOne({
          employeeId: leaveRequest.employeeId,
        });
      }
      if (!employee && leaveRequest.employeeName) {
        employee = await this.employeeModel.findOne({
          name: new RegExp(`^${leaveRequest.employeeName.trim()}$`, 'i'),
        });
      }

      if (employee) {
        employee.leaveBalance = Math.max(
          0,
          employee.leaveBalance - leaveRequest.days,
        );
        await employee.save();
      }
    }

    return leaveRequest.save();
  }

  async remove(id: string): Promise<{ message: string }> {
    const deleted = await this.leaveRequestModel.findByIdAndDelete(id);
    if (!deleted) {
      throw new NotFoundException('Leave request not found');
    }
    return { message: 'Leave request deleted successfully' };
  }
}
