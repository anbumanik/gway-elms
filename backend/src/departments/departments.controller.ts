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
import type { Department } from '@prisma/client';

import { Roles } from '../common/decorators/roles.decorator';
import { JwtAuthGuard } from '../common/guards/jwt-auth.guard';
import { RolesGuard } from '../common/guards/roles.guard';
import { ParseIdPipe } from '../common/pipes/parse-id.pipe';
import { DepartmentsService } from './departments.service';
import { CreateDepartmentDto } from './dto/create-department.dto';
import { UpdateDepartmentDto } from './dto/update-department.dto';

@Controller('departments')
@UseGuards(JwtAuthGuard, RolesGuard)
export class DepartmentsController {
  constructor(private readonly departmentsService: DepartmentsService) {}

  @Get()
  async findAll(): Promise<Department[]> {
    return this.departmentsService.findAll();
  }

  @Get(':id')
  async findOne(@Param('id', ParseIdPipe) id: string): Promise<Department> {
    return this.departmentsService.findOne(id);
  }

  @Post()
  @Roles('ADMIN')
  async create(@Body() createData: CreateDepartmentDto): Promise<Department> {
    return this.departmentsService.create(createData);
  }

  @Patch(':id')
  @Roles('ADMIN')
  async update(
    @Param('id', ParseIdPipe) id: string,
    @Body() updateData: UpdateDepartmentDto,
  ): Promise<Department> {
    return this.departmentsService.update(id, updateData);
  }

  @Delete(':id')
  @Roles('ADMIN')
  async remove(
    @Param('id', ParseIdPipe) id: string,
  ): Promise<{ message: string }> {
    return this.departmentsService.remove(id);
  }
}
