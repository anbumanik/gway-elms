import {
  Body,
  Controller,
  Delete,
  Get,
  Param,
  Patch,
  Post,
  Query,
  Req,
  UseGuards,
} from '@nestjs/common';
import type { Employee } from '@prisma/client';

import { Roles } from '../common/decorators/roles.decorator';
import { JwtAuthGuard } from '../common/guards/jwt-auth.guard';
import { RolesGuard } from '../common/guards/roles.guard';
import type { AuthenticatedRequest } from '../common/interfaces/auth.interface';
import { ParseIdPipe } from '../common/pipes/parse-id.pipe';
import { CreateEmployeeDto } from './dto/create-employee.dto';
import { ToggleTemporaryPasswordDto } from './dto/toggle-temporary-password.dto';
import { UpdateEmployeeDto } from './dto/update-employee.dto';
import {
  EmployeeQuery,
  EmployeesService,
  PaginatedEmployeesResult,
  PasswordResetRequestSummary,
  TemporaryPasswordResult,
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

  @Get('password-reset-requests')
  @Roles('ADMIN')
  async findPendingPasswordResetRequests(): Promise<
    PasswordResetRequestSummary[]
  > {
    return this.employeesService.findPendingPasswordResetRequests();
  }

  @Patch(':id/temporary-password')
  @Roles('ADMIN')
  async setTemporaryPassword(
    @Param('id', ParseIdPipe) id: string,
    @Body() toggleData: ToggleTemporaryPasswordDto,
    @Req() req: AuthenticatedRequest,
  ): Promise<TemporaryPasswordResult> {
    return this.employeesService.setTemporaryPassword(
      id,
      toggleData.enabled,
      req.user.name,
    );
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
