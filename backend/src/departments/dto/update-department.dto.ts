import { IsIn, IsOptional, IsString } from 'class-validator';
import type { ActiveStatus } from '../../common/interfaces/domain.types';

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
