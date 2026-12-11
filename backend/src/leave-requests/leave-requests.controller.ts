import {
  Body,
  Controller,
  Delete,
  Get,
  Param,
  Patch,
  Post,
  Req,
  UseGuards,
} from '@nestjs/common';
import type { LeaveRequest } from '@prisma/client';

import { Roles } from '../common/decorators/roles.decorator';
import { JwtAuthGuard } from '../common/guards/jwt-auth.guard';
import { RolesGuard } from '../common/guards/roles.guard';
import type { AuthenticatedRequest } from '../common/interfaces/auth.interface';
import { ParseIdPipe } from '../common/pipes/parse-id.pipe';
import { CreateLeaveRequestDto } from './dto/create-leave-request.dto';
import { ReviewLeaveRequestDto } from './dto/review-leave-request.dto';
import { UpdateLeaveRequestDto } from './dto/update-leave-request.dto';
import {
  EnrichedLeaveRequest,
  LeaveRequestsService,
} from './leave-requests.service';

@Controller('leaves')
@UseGuards(JwtAuthGuard, RolesGuard)
export class LeaveRequestsController {
  constructor(private readonly leaveRequestsService: LeaveRequestsService) {}

  @Get()
  async findAll(
    @Req() req: AuthenticatedRequest,
  ): Promise<EnrichedLeaveRequest[]> {
    return this.leaveRequestsService.findAll(req.user);
  }

  @Get('history')
  async findHistory(
    @Req() req: AuthenticatedRequest,
  ): Promise<EnrichedLeaveRequest[]> {
    return this.leaveRequestsService.findHistory(req.user);
  }

  @Get(':id')
  async findOne(
    @Param('id', ParseIdPipe) id: string,
  ): Promise<EnrichedLeaveRequest> {
    return this.leaveRequestsService.findOne(id);
  }

  @Post()
  @Roles('EMPLOYEE', 'MANAGER', 'ADMIN')
  async create(
    @Body() createData: CreateLeaveRequestDto,
    @Req() req: AuthenticatedRequest,
  ): Promise<LeaveRequest> {
    return this.leaveRequestsService.create(createData, req.user);
  }

  @Patch(':id')
  @Roles('EMPLOYEE', 'MANAGER', 'ADMIN')
  async update(
    @Param('id', ParseIdPipe) id: string,
    @Body() updateData: UpdateLeaveRequestDto,
  ): Promise<LeaveRequest> {
    return this.leaveRequestsService.update(id, updateData);
  }

  @Patch(':id/cancel')
  @Roles('EMPLOYEE')
  async cancel(
    @Param('id', ParseIdPipe) id: string,
    @Req() req: AuthenticatedRequest,
  ): Promise<LeaveRequest> {
    return this.leaveRequestsService.cancel(id, req.user);
  }

  @Patch(':id/review')
  @Roles('MANAGER', 'ADMIN')
  async review(
    @Param('id', ParseIdPipe) id: string,
    @Body() reviewData: ReviewLeaveRequestDto,
    @Req() req: AuthenticatedRequest,
  ): Promise<LeaveRequest> {
    const reviewerName = req?.user?.name || 'Manager';
    return this.leaveRequestsService.review(id, reviewData, reviewerName);
  }

  @Delete(':id')
  @Roles('MANAGER', 'ADMIN')
  async remove(
    @Param('id', ParseIdPipe) id: string,
  ): Promise<{ message: string }> {
    return this.leaveRequestsService.remove(id);
  }
}
