import {
  Injectable,
  BadRequestException,
  NotFoundException,
  ForbiddenException,
} from '@nestjs/common';

@Injectable()
export class LeaveRequestsService {
  constructor(leaveRequestModel, employeeModel) {
    this.leaveRequestModel = leaveRequestModel;
    this.employeeModel = employeeModel;
  }

  // Calculate inclusive number of days between two YYYY-MM-DD strings
  calculateDays(fromDate, toDate) {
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

  async enrichWithEmployeeData(requests) {
    const employees = await this.employeeModel.find({}).lean();
    const empByRef = new Map(employees.map((e) => [String(e._id), e]));
    const empById = new Map(employees.map((e) => [e.employeeId, e]));
    const empByName = new Map(employees.map((e) => [e.name.toLowerCase().trim(), e]));

    return requests.map((req) => {
      let emp = null;
      if (req.employeeRef && empByRef.has(String(req.employeeRef))) {
        emp = empByRef.get(String(req.employeeRef));
      } else if (req.employeeId && empById.has(req.employeeId)) {
        emp = empById.get(req.employeeId);
      } else if (req.employeeName && empByName.has(req.employeeName.toLowerCase().trim())) {
        emp = empByName.get(req.employeeName.toLowerCase().trim());
      }

      return {
        ...req,
        id: req._id,
        leaveBalance: emp ? emp.leaveBalance : 20,
        employeeId: emp ? emp.employeeId : (req.employeeId || ''),
        department: emp?.department || '',
        designation: emp?.designation || '',
      };
    });
  }

  async findAll(user) {
    const filter =
      user?.role === 'EMPLOYEE' ? { userId: user.userId } : {};
    const requests = await this.leaveRequestModel.find(filter).sort({ createdAt: -1 }).lean();
    return this.enrichWithEmployeeData(requests);
  }

  async findHistory(user) {
    const filter = {
      status: { $in: ['Approved', 'Rejected', 'Cancelled'] },
    };
    if (user?.role === 'EMPLOYEE') {
      filter.userId = user.userId;
    }
    const requests = await this.leaveRequestModel.find(filter).sort({ updatedAt: -1 }).lean();
    return this.enrichWithEmployeeData(requests);
  }

  async findOne(id) {
    const leaveRequest = await this.leaveRequestModel.findById(id).lean();
    if (!leaveRequest) {
      throw new NotFoundException('Leave request not found');
    }
    const [enriched] = await this.enrichWithEmployeeData([leaveRequest]);
    return enriched;
  }

  async create(createData, user) {
    const days = this.calculateDays(createData.fromDate, createData.toDate);

    let employee = null;
    if (createData.employeeRef) {
      employee = await this.employeeModel.findById(createData.employeeRef);
    }
    if (!employee && createData.employeeId) {
      employee = await this.employeeModel.findOne({ employeeId: createData.employeeId });
    }
    if (!employee && user?.email) {
      employee = await this.employeeModel.findOne({ email: user.email.toLowerCase() });
    }
    if (!employee && createData.employeeName) {
      employee = await this.employeeModel.findOne({
        name: new RegExp('^' + createData.employeeName.trim() + '$', 'i'),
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

  async update(id, updateData) {
    const leaveRequest = await this.leaveRequestModel.findById(id);
    if (!leaveRequest) {
      throw new NotFoundException('Leave request not found');
    }

    if (leaveRequest.status !== 'Pending') {
      throw new BadRequestException('Only pending leave requests can be edited');
    }

    const nextFromDate = updateData.fromDate || leaveRequest.fromDate;
    const nextToDate = updateData.toDate || leaveRequest.toDate;
    const days = this.calculateDays(nextFromDate, nextToDate);

    if (updateData.employeeRef !== undefined) {
      leaveRequest.employeeRef = updateData.employeeRef || null;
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

  async cancel(id, user) {
    const leaveRequest = await this.leaveRequestModel.findById(id);
    if (!leaveRequest) {
      throw new NotFoundException('Leave request not found');
    }

    if (leaveRequest.status !== 'Pending') {
      throw new BadRequestException('Only pending leave requests can be cancelled');
    }

    if (user && user.role !== 'EMPLOYEE') {
      throw new ForbiddenException('Only the employee who applied can cancel this leave request');
    }

    if (
      user &&
      leaveRequest.userId &&
      String(leaveRequest.userId) !== String(user.userId)
    ) {
      throw new ForbiddenException('You can only cancel your own leave requests');
    }

    leaveRequest.status = 'Cancelled';
    return leaveRequest.save();
  }

  async review(id, reviewData, reviewerName = 'Admin') {
    const leaveRequest = await this.leaveRequestModel.findById(id);
    if (!leaveRequest) {
      throw new NotFoundException('Leave request not found');
    }

    if (leaveRequest.status !== 'Pending') {
      throw new BadRequestException('This leave request has already been processed');
    }

    leaveRequest.status = reviewData.status;
    leaveRequest.comments = (reviewData.comments || '').trim();
    leaveRequest.reviewedBy = reviewerName;
    leaveRequest.reviewedAt = new Date();

    // Deduct leave balance if approved and matching employee exists
    if (reviewData.status === 'Approved') {
      let employee = null;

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
          name: new RegExp('^' + leaveRequest.employeeName.trim() + '$', 'i'),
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

  async remove(id) {
    const deleted = await this.leaveRequestModel.findByIdAndDelete(id);
    if (!deleted) {
      throw new NotFoundException('Leave request not found');
    }
    return { message: 'Leave request deleted successfully' };
  }
}
