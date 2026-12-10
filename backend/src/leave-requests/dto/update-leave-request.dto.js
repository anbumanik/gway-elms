import { IsOptional, IsString, MinLength } from 'class-validator';

export class UpdateLeaveRequestDto {
  @IsOptional()
  @IsString()
  employeeRef;

  @IsOptional()
  @IsString()
  employeeId;

  @IsOptional()
  @IsString()
  employeeName;

  @IsOptional()
  @IsString()
  leaveType;

  @IsOptional()
  @IsString()
  fromDate;

  @IsOptional()
  @IsString()
  toDate;

  @IsOptional()
  @IsString()
  @MinLength(5, { message: 'Reason must be at least 5 characters' })
  reason;
}
