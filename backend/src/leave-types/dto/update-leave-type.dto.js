import { Type } from 'class-transformer';
import { IsIn, IsInt, IsOptional, IsString, Min } from 'class-validator';

export class UpdateLeaveTypeDto {
  @IsOptional()
  @IsString()
  name;

  @IsOptional()
  @Type(() => Number)
  @IsInt({ message: 'Maximum days must be a whole number' })
  @Min(1, { message: 'Maximum days must be at least 1' })
  maxDays;

  @IsOptional()
  @IsString()
  description;

  @IsOptional()
  @IsIn(['Active', 'Inactive'], { message: 'Status must be Active or Inactive' })
  status;
}
