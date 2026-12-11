import { IsIn, IsNotEmpty, IsOptional, IsString } from 'class-validator';
import type { ActiveStatus } from '../../common/interfaces/domain.types';

export class CreateDepartmentDto {
  @IsOptional()
  @IsString()
  departmentCode?: string;

  @IsString()
  @IsNotEmpty({ message: 'Department name is required' })
  name: string;

  @IsString()
  @IsNotEmpty({ message: 'Description is required' })
  description: string;

  @IsOptional()
  @IsIn(['Active', 'Inactive'], {
    message: 'Status must be Active or Inactive',
  })
  status?: ActiveStatus;
}
