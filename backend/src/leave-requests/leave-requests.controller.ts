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

import { Roles } from '../common/decorators/roles.decorator';
import { JwtAuthGuard } from '../common/guards/jwt-auth.guard';
import { RolesGuard } from '../common/guards/roles.guard';
import type { AuthenticatedRequest } from '../common/interfaces/auth.interface';
import { ParseObjectIdPipe } from '../common/pipes/parse-object-id.pipe';
import { CreateLeaveRequestDto } from './dto/create-leave-request.dto';
import { ReviewLeaveRequestDto } from './dto/review-leave-request.dto';
import { UpdateLeaveRequestDto } from './dto/update-leave-request.dto';
import {
  EnrichedLeaveRequest,
  LeaveRequestsService,
} from './leave-requests.service';
import { LeaveRequestDocument } from './schemas/leave-request.schema';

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
    @Param('id', ParseObjectIdPipe) id: string,
  ): Promise<EnrichedLeaveRequest> {
    return this.leaveRequestsService.findOne(id);
  }

  @Post()
  @Roles('EMPLOYEE', 'MANAGER', 'ADMIN')
  async create(
    @Body() createData: CreateLeaveRequestDto,
    @Req() req: AuthenticatedRequest,
  ): Promise<LeaveRequestDocument> {
    return this.leaveRequestsService.create(createData, req.user);
  }

  @Patch(':id')
  @Roles('EMPLOYEE', 'MANAGER', 'ADMIN')
  async update(
    @Param('id', ParseObjectIdPipe) id: string,
    @Body() updateData: UpdateLeaveRequestDto,
  ): Promise<LeaveRequestDocument> {
    return this.leaveRequestsService.update(id, updateData);
  }

  @Patch(':id/cancel')
  @Roles('EMPLOYEE')
  async cancel(
    @Param('id', ParseObjectIdPipe) id: string,
    @Req() req: AuthenticatedRequest,
  ): Promise<LeaveRequestDocument> {
    return this.leaveRequestsService.cancel(id, req.user);
  }

  @Patch(':id/review')
  @Roles('MANAGER', 'ADMIN')
  async review(
    @Param('id', ParseObjectIdPipe) id: string,
    @Body() reviewData: ReviewLeaveRequestDto,
    @Req() req: AuthenticatedRequest,
  ): Promise<LeaveRequestDocument> {
    const reviewerName = req?.user?.name || 'Manager';
    return this.leaveRequestsService.review(id, reviewData, reviewerName);
  }

  @Delete(':id')
  @Roles('MANAGER', 'ADMIN')
  async remove(
    @Param('id', ParseObjectIdPipe) id: string,
  ): Promise<{ message: string }> {
    return this.leaveRequestsService.remove(id);
  }
}
