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
  UseGuards,
} from '@nestjs/common';

import { LeaveTypesService } from './leave-types.service';
import { JwtAuthGuard } from '../common/guards/jwt-auth.guard';
import { RolesGuard } from '../common/guards/roles.guard';
import { Roles } from '../common/decorators/roles.decorator';
import { ParseObjectIdPipe } from '../common/pipes/parse-object-id.pipe';
import { CreateLeaveTypeDto } from './dto/create-leave-type.dto';
import { UpdateLeaveTypeDto } from './dto/update-leave-type.dto';

@Controller('leave-types')
@UseGuards(JwtAuthGuard, RolesGuard)
export class LeaveTypesController {
  constructor(leaveTypesService) {
    this.leaveTypesService = leaveTypesService;
  }

  @Get()
  async findAll() {
    return this.leaveTypesService.findAll();
  }

  @Get(':id')
  @Bind(Param('id', ParseObjectIdPipe))
  async findOne(id) {
    return this.leaveTypesService.findOne(id);
  }

  @Post()
  @Roles('ADMIN')
  @Bind(Body())
  async create(createData) {
    return this.leaveTypesService.create(createData);
  }

  @Patch(':id')
  @Roles('ADMIN')
  @Bind(Param('id', ParseObjectIdPipe), Body())
  async update(id, updateData) {
    return this.leaveTypesService.update(id, updateData);
  }

  @Delete(':id')
  @Roles('ADMIN')
  @Bind(Param('id', ParseObjectIdPipe))
  async remove(id) {
    return this.leaveTypesService.remove(id);
  }
}

Reflect.defineMetadata('design:paramtypes', [LeaveTypesService], LeaveTypesController);
Reflect.defineMetadata('design:paramtypes', [CreateLeaveTypeDto], LeaveTypesController.prototype, 'create');
Reflect.defineMetadata('design:paramtypes', [String, UpdateLeaveTypeDto], LeaveTypesController.prototype, 'update');
