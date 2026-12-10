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
  Query,
  UseGuards,
} from '@nestjs/common';

import { EmployeesService } from './employees.service';
import { JwtAuthGuard } from '../common/guards/jwt-auth.guard';
import { RolesGuard } from '../common/guards/roles.guard';
import { Roles } from '../common/decorators/roles.decorator';
import { ParseObjectIdPipe } from '../common/pipes/parse-object-id.pipe';
import { CreateEmployeeDto } from './dto/create-employee.dto';
import { UpdateEmployeeDto } from './dto/update-employee.dto';

@Controller('employees')
@UseGuards(JwtAuthGuard, RolesGuard)
export class EmployeesController {
  constructor(employeesService) {
    this.employeesService = employeesService;
  }

  @Get()
  @Bind(Query())
  async findAll(query) {
    return this.employeesService.findAll(query);
  }

  @Get(':id')
  @Bind(Param('id', ParseObjectIdPipe))
  async findOne(id) {
    return this.employeesService.findOne(id);
  }

  @Post()
  @Roles('ADMIN')
  @Bind(Body())
  async create(createData) {
    return this.employeesService.create(createData);
  }

  @Patch(':id')
  @Roles('ADMIN')
  @Bind(Param('id', ParseObjectIdPipe), Body())
  async update(id, updateData) {
    return this.employeesService.update(id, updateData);
  }

  @Delete(':id')
  @Roles('ADMIN')
  @Bind(Param('id', ParseObjectIdPipe))
  async remove(id) {
    return this.employeesService.remove(id);
  }
}

Reflect.defineMetadata('design:paramtypes', [EmployeesService], EmployeesController);
Reflect.defineMetadata('design:paramtypes', [CreateEmployeeDto], EmployeesController.prototype, 'create');
Reflect.defineMetadata('design:paramtypes', [String, UpdateEmployeeDto], EmployeesController.prototype, 'update');
