import { IsOptional, IsString, MinLength } from 'class-validator';

export class UpdateLeaveRequestDto {
  @IsOptional()
  @IsString()
  employeeRef?: string;

  @IsOptional()
  @IsString()
  employeeId?: string;

  @IsOptional()
  @IsString()
  employeeName?: string;

  @IsOptional()
  @IsString()
  leaveType?: string;

  @IsOptional()
  @IsString()
  fromDate?: string;

  @IsOptional()
  @IsString()
  toDate?: string;

  @IsOptional()
  @IsString()
  @MinLength(5, { message: 'Reason must be at least 5 characters' })
  reason?: string;
}
