import {
  Body,
  Controller,
  Delete,
  Get,
  Param,
  Patch,
  Post,
  UseGuards,
} from '@nestjs/common';
import type { LeaveType } from '@prisma/client';

import { Roles } from '../common/decorators/roles.decorator';
import { JwtAuthGuard } from '../common/guards/jwt-auth.guard';
import { RolesGuard } from '../common/guards/roles.guard';
import { ParseIdPipe } from '../common/pipes/parse-id.pipe';
import { CreateLeaveTypeDto } from './dto/create-leave-type.dto';
import { UpdateLeaveTypeDto } from './dto/update-leave-type.dto';
import { LeaveTypesService } from './leave-types.service';

@Controller('leave-types')
@UseGuards(JwtAuthGuard, RolesGuard)
export class LeaveTypesController {
  constructor(private readonly leaveTypesService: LeaveTypesService) {}

  @Get()
  async findAll(): Promise<LeaveType[]> {
    return this.leaveTypesService.findAll();
  }

  @Get(':id')
  async findOne(@Param('id', ParseIdPipe) id: string): Promise<LeaveType> {
    return this.leaveTypesService.findOne(id);
  }

  @Post()
  @Roles('ADMIN')
  async create(@Body() createData: CreateLeaveTypeDto): Promise<LeaveType> {
    return this.leaveTypesService.create(createData);
  }

  @Patch(':id')
  @Roles('ADMIN')
  async update(
    @Param('id', ParseIdPipe) id: string,
    @Body() updateData: UpdateLeaveTypeDto,
  ): Promise<LeaveType> {
    return this.leaveTypesService.update(id, updateData);
  }

  @Delete(':id')
  @Roles('ADMIN')
  async remove(
    @Param('id', ParseIdPipe) id: string,
  ): Promise<{ message: string }> {
    return this.leaveTypesService.remove(id);
  }
}
