import {
  Body,
  Controller,
  Delete,
  Get,
  Param,
  Patch,
  Post,
  Query,
  UseGuards,
} from '@nestjs/common';
import type { Employee } from '@prisma/client';

import { Roles } from '../common/decorators/roles.decorator';
import { JwtAuthGuard } from '../common/guards/jwt-auth.guard';
import { RolesGuard } from '../common/guards/roles.guard';
import { ParseIdPipe } from '../common/pipes/parse-id.pipe';
import { CreateEmployeeDto } from './dto/create-employee.dto';
import { UpdateEmployeeDto } from './dto/update-employee.dto';
import {
  EmployeeQuery,
  EmployeesService,
  PaginatedEmployeesResult,
} from './employees.service';

@Controller('employees')
@UseGuards(JwtAuthGuard, RolesGuard)
export class EmployeesController {
  constructor(private readonly employeesService: EmployeesService) {}

  @Get()
  async findAll(
    @Query() query: EmployeeQuery,
  ): Promise<PaginatedEmployeesResult> {
    return this.employeesService.findAll(query);
  }

  @Get(':id')
  async findOne(@Param('id', ParseIdPipe) id: string): Promise<Employee> {
    return this.employeesService.findOne(id);
  }

  @Post()
  @Roles('ADMIN')
  async create(@Body() createData: CreateEmployeeDto): Promise<Employee> {
    return this.employeesService.create(createData);
  }

  @Patch(':id')
  @Roles('ADMIN')
  async update(
    @Param('id', ParseIdPipe) id: string,
    @Body() updateData: UpdateEmployeeDto,
  ): Promise<Employee> {
    return this.employeesService.update(id, updateData);
  }

  @Delete(':id')
  @Roles('ADMIN')
  async remove(
    @Param('id', ParseIdPipe) id: string,
  ): Promise<{ message: string }> {
    return this.employeesService.remove(id);
  }
}
