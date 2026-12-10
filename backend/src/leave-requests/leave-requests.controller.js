import 'reflect-metadata';
import {
  Controller,
  Get,
  Post,
  Patch,
  Delete,
  Bind,
  Param,
  Body,
  Req,
  UseGuards,
} from '@nestjs/common';

import { LeaveRequestsService } from './leave-requests.service';
import { JwtAuthGuard } from '../common/guards/jwt-auth.guard';
import { RolesGuard } from '../common/guards/roles.guard';
import { Roles } from '../common/decorators/roles.decorator';
import { ParseObjectIdPipe } from '../common/pipes/parse-object-id.pipe';
import { CreateLeaveRequestDto } from './dto/create-leave-request.dto';
import { UpdateLeaveRequestDto } from './dto/update-leave-request.dto';
import { ReviewLeaveRequestDto } from './dto/review-leave-request.dto';

@Controller('leaves')
@UseGuards(JwtAuthGuard, RolesGuard)
export class LeaveRequestsController {
  constructor(leaveRequestsService) {
    this.leaveRequestsService = leaveRequestsService;
  }

  @Get()
  @Bind(Req())
  async findAll(req) {
    return this.leaveRequestsService.findAll(req.user);
  }

  @Get('history')
  @Bind(Req())
  async findHistory(req) {
    return this.leaveRequestsService.findHistory(req.user);
  }

  @Get(':id')
  @Bind(Param('id', ParseObjectIdPipe))
  async findOne(id) {
    return this.leaveRequestsService.findOne(id);
  }

  @Post()
  @Roles('EMPLOYEE', 'MANAGER', 'ADMIN')
  @Bind(Body(), Req())
  async create(createData, req) {
    return this.leaveRequestsService.create(createData, req.user);
  }

  @Patch(':id')
  @Roles('EMPLOYEE', 'MANAGER', 'ADMIN')
  @Bind(Param('id', ParseObjectIdPipe), Body())
  async update(id, updateData) {
    return this.leaveRequestsService.update(id, updateData);
  }

  @Patch(':id/cancel')
  @Roles('EMPLOYEE')
  @Bind(Param('id', ParseObjectIdPipe), Req())
  async cancel(id, req) {
    return this.leaveRequestsService.cancel(id, req.user);
  }

  @Patch(':id/review')
  @Roles('MANAGER', 'ADMIN')
  @Bind(Param('id', ParseObjectIdPipe), Body(), Req())
  async review(id, reviewData, req) {
    const reviewerName = req?.user?.name || 'Manager';
    return this.leaveRequestsService.review(id, reviewData, reviewerName);
  }

  @Delete(':id')
  @Roles('MANAGER', 'ADMIN')
  @Bind(Param('id', ParseObjectIdPipe))
  async remove(id) {
    return this.leaveRequestsService.remove(id);
  }
}

Reflect.defineMetadata('design:paramtypes', [LeaveRequestsService], LeaveRequestsController);
Reflect.defineMetadata('design:paramtypes', [CreateLeaveRequestDto, Object], LeaveRequestsController.prototype, 'create');
Reflect.defineMetadata('design:paramtypes', [String, UpdateLeaveRequestDto], LeaveRequestsController.prototype, 'update');
Reflect.defineMetadata('design:paramtypes', [String, ReviewLeaveRequestDto, Object], LeaveRequestsController.prototype, 'review');
