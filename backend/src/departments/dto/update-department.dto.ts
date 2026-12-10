import { IsIn, IsOptional, IsString } from 'class-validator';
import type { ActiveStatus } from '../schemas/department.schema';

export class UpdateDepartmentDto {
  @IsOptional()
  @IsString()
  name?: string;

  @IsOptional()
  @IsString()
  description?: string;

  @IsOptional()
  @IsIn(['Active', 'Inactive'], {
    message: 'Status must be Active or Inactive',
  })
  status?: ActiveStatus;
}
