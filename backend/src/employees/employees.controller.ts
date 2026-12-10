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

import { Roles } from '../common/decorators/roles.decorator';
import { JwtAuthGuard } from '../common/guards/jwt-auth.guard';
import { RolesGuard } from '../common/guards/roles.guard';
import { ParseObjectIdPipe } from '../common/pipes/parse-object-id.pipe';
import { CreateEmployeeDto } from './dto/create-employee.dto';
import { UpdateEmployeeDto } from './dto/update-employee.dto';
import {
  EmployeeQuery,
  EmployeesService,
  PaginatedEmployeesResult,
} from './employees.service';
import { EmployeeDocument } from './schemas/employee.schema';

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
  async findOne(
    @Param('id', ParseObjectIdPipe) id: string,
  ): Promise<EmployeeDocument> {
    return this.employeesService.findOne(id);
  }

  @Post()
  @Roles('ADMIN')
  async create(
    @Body() createData: CreateEmployeeDto,
  ): Promise<EmployeeDocument> {
    return this.employeesService.create(createData);
  }

  @Patch(':id')
  @Roles('ADMIN')
  async update(
    @Param('id', ParseObjectIdPipe) id: string,
    @Body() updateData: UpdateEmployeeDto,
  ): Promise<EmployeeDocument> {
    return this.employeesService.update(id, updateData);
  }

  @Delete(':id')
  @Roles('ADMIN')
  async remove(
    @Param('id', ParseObjectIdPipe) id: string,
  ): Promise<{ message: string }> {
    return this.employeesService.remove(id);
  }
}
