import { Type } from 'class-transformer';
import {
  IsIn,
  IsInt,
  IsNotEmpty,
  IsOptional,
  IsString,
  Min,
} from 'class-validator';

export class CreateLeaveTypeDto {
  @IsString()
  @IsNotEmpty({ message: 'Leave type name is required' })
  name;

  @Type(() => Number)
  @IsInt({ message: 'Maximum days must be a whole number' })
  @Min(1, { message: 'Maximum days must be at least 1' })
  maxDays;

  @IsString()
  @IsNotEmpty({ message: 'Description is required' })
  description;

  @IsOptional()
  @IsIn(['Active', 'Inactive'], { message: 'Status must be Active or Inactive' })
  status;
}
