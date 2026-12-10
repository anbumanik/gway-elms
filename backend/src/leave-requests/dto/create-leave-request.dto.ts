import { IsNotEmpty, IsOptional, IsString, MinLength } from 'class-validator';

export class CreateLeaveRequestDto {
  @IsOptional()
  @IsString()
  employeeRef?: string;

  @IsOptional()
  @IsString()
  employeeId?: string;

  @IsString()
  @IsNotEmpty({ message: 'Employee name is required' })
  employeeName: string;

  @IsString()
  @IsNotEmpty({ message: 'Leave type is required' })
  leaveType: string;

  @IsString()
  @IsNotEmpty({ message: 'From date is required' })
  fromDate: string;

  @IsString()
  @IsNotEmpty({ message: 'To date is required' })
  toDate: string;

  @IsString()
  @MinLength(5, { message: 'Reason must be at least 5 characters' })
  @IsNotEmpty({ message: 'Reason is required' })
  reason: string;
}
