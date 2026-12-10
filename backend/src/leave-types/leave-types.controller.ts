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

import { Roles } from '../common/decorators/roles.decorator';
import { JwtAuthGuard } from '../common/guards/jwt-auth.guard';
import { RolesGuard } from '../common/guards/roles.guard';
import { ParseObjectIdPipe } from '../common/pipes/parse-object-id.pipe';
import { CreateLeaveTypeDto } from './dto/create-leave-type.dto';
import { UpdateLeaveTypeDto } from './dto/update-leave-type.dto';
import { LeaveTypesService } from './leave-types.service';
import { LeaveTypeDocument } from './schemas/leave-type.schema';

@Controller('leave-types')
@UseGuards(JwtAuthGuard, RolesGuard)
export class LeaveTypesController {
  constructor(private readonly leaveTypesService: LeaveTypesService) {}

  @Get()
  async findAll(): Promise<LeaveTypeDocument[]> {
    return this.leaveTypesService.findAll();
  }

  @Get(':id')
  async findOne(
    @Param('id', ParseObjectIdPipe) id: string,
  ): Promise<LeaveTypeDocument> {
    return this.leaveTypesService.findOne(id);
  }

  @Post()
  @Roles('ADMIN')
  async create(
    @Body() createData: CreateLeaveTypeDto,
  ): Promise<LeaveTypeDocument> {
    return this.leaveTypesService.create(createData);
  }

  @Patch(':id')
  @Roles('ADMIN')
  async update(
    @Param('id', ParseObjectIdPipe) id: string,
    @Body() updateData: UpdateLeaveTypeDto,
  ): Promise<LeaveTypeDocument> {
    return this.leaveTypesService.update(id, updateData);
  }

  @Delete(':id')
  @Roles('ADMIN')
  async remove(
    @Param('id', ParseObjectIdPipe) id: string,
  ): Promise<{ message: string }> {
    return this.leaveTypesService.remove(id);
  }
}
