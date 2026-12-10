import { IsNotEmpty, IsOptional, IsString, MinLength } from 'class-validator';

export class CreateLeaveRequestDto {
  @IsOptional()
  @IsString()
  employeeRef;

  @IsOptional()
  @IsString()
  employeeId;

  @IsString()
  @IsNotEmpty({ message: 'Employee name is required' })
  employeeName;

  @IsString()
  @IsNotEmpty({ message: 'Leave type is required' })
  leaveType;

  @IsString()
  @IsNotEmpty({ message: 'From date is required' })
  fromDate;

  @IsString()
  @IsNotEmpty({ message: 'To date is required' })
  toDate;

  @IsString()
  @MinLength(5, { message: 'Reason must be at least 5 characters' })
  @IsNotEmpty({ message: 'Reason is required' })
  reason;
}
