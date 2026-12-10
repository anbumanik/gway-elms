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

import { DepartmentsService } from './departments.service';
import { JwtAuthGuard } from '../common/guards/jwt-auth.guard';
import { RolesGuard } from '../common/guards/roles.guard';
import { Roles } from '../common/decorators/roles.decorator';
import { ParseObjectIdPipe } from '../common/pipes/parse-object-id.pipe';
import { CreateDepartmentDto } from './dto/create-department.dto';
import { UpdateDepartmentDto } from './dto/update-department.dto';

@Controller('departments')
@UseGuards(JwtAuthGuard, RolesGuard)
export class DepartmentsController {
  constructor(departmentsService) {
    this.departmentsService = departmentsService;
  }

  @Get()
  async findAll() {
    return this.departmentsService.findAll();
  }

  @Get(':id')
  @Bind(Param('id', ParseObjectIdPipe))
  async findOne(id) {
    return this.departmentsService.findOne(id);
  }

  @Post()
  @Roles('ADMIN')
  @Bind(Body())
  async create(createData) {
    return this.departmentsService.create(createData);
  }

  @Patch(':id')
  @Roles('ADMIN')
  @Bind(Param('id', ParseObjectIdPipe), Body())
  async update(id, updateData) {
    return this.departmentsService.update(id, updateData);
  }

  @Delete(':id')
  @Roles('ADMIN')
  @Bind(Param('id', ParseObjectIdPipe))
  async remove(id) {
    return this.departmentsService.remove(id);
  }
}

Reflect.defineMetadata('design:paramtypes', [DepartmentsService], DepartmentsController);
Reflect.defineMetadata('design:paramtypes', [CreateDepartmentDto], DepartmentsController.prototype, 'create');
Reflect.defineMetadata('design:paramtypes', [String, UpdateDepartmentDto], DepartmentsController.prototype, 'update');
