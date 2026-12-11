import { Type } from 'class-transformer';
import {
  IsEmail,
  IsIn,
  IsNotEmpty,
  IsNumber,
  IsOptional,
  IsString,
  Matches,
  Min,
} from 'class-validator';
import type {
  EmployeeRole,
  EmployeeStatus,
} from '../../common/interfaces/domain.types';

export class CreateEmployeeDto {
  @IsOptional()
  @IsString()
  employeeId?: string;

  @IsString()
  @Matches(/^[A-Za-z\s]+$/, { message: 'Name must contain letters only' })
  @IsNotEmpty({ message: 'Employee name is required' })
  name: string;

  @IsEmail({}, { message: 'Enter a valid email address' })
  @IsNotEmpty({ message: 'Email is required' })
  email: string;

  @IsString()
  @Matches(/^[0-9]{10}$/, { message: 'Phone must be a 10-digit number' })
  @IsNotEmpty({ message: 'Phone number is required' })
  phone: string;

  @IsOptional()
  @IsIn(['EMPLOYEE', 'MANAGER'], {
    message: 'Role must be EMPLOYEE or MANAGER',
  })
  role?: EmployeeRole;

  @IsString()
  @IsNotEmpty({ message: 'Department is required' })
  department: string;

  @IsString()
  @IsNotEmpty({ message: 'Designation is required' })
  designation: string;

  @IsString()
  @IsNotEmpty({ message: 'Date of joining is required' })
  doj: string;

  @IsOptional()
  @Type(() => Number)
  @IsNumber({}, { message: 'Leave balance must be a number' })
  @Min(0, { message: 'Leave balance cannot be negative' })
  leaveBalance?: number;

  @IsOptional()
  @IsIn(['Active', 'Inactive', 'On Leave'], {
    message: 'Status must be Active, Inactive, or On Leave',
  })
  status?: EmployeeStatus;
}
