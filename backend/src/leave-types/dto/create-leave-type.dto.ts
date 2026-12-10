import { Type } from 'class-transformer';
import {
  IsIn,
  IsInt,
  IsNotEmpty,
  IsOptional,
  IsString,
  Min,
} from 'class-validator';
import type { ActiveStatus } from '../../departments/schemas/department.schema';

export class CreateLeaveTypeDto {
  @IsString()
  @IsNotEmpty({ message: 'Leave type name is required' })
  name: string;

  @Type(() => Number)
  @IsInt({ message: 'Maximum days must be a whole number' })
  @Min(1, { message: 'Maximum days must be at least 1' })
  maxDays: number;

  @IsString()
  @IsNotEmpty({ message: 'Description is required' })
  description: string;

  @IsOptional()
  @IsIn(['Active', 'Inactive'], {
    message: 'Status must be Active or Inactive',
  })
  status?: ActiveStatus;
}
