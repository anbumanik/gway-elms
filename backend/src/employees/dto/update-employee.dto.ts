import { Type } from 'class-transformer';
import {
  IsEmail,
  IsIn,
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

export class UpdateEmployeeDto {
  @IsOptional()
  @IsString()
  employeeId?: string;

  @IsOptional()
  @IsString()
  @Matches(/^[A-Za-z\s]+$/, { message: 'Name must contain letters only' })
  name?: string;

  @IsOptional()
  @IsEmail({}, { message: 'Enter a valid email address' })
  email?: string;

  @IsOptional()
  @IsString()
  @Matches(/^[0-9]{10}$/, { message: 'Phone must be a 10-digit number' })
  phone?: string;

  @IsOptional()
  @IsIn(['EMPLOYEE', 'MANAGER'], {
    message: 'Role must be EMPLOYEE or MANAGER',
  })
  role?: EmployeeRole;

  @IsOptional()
  @IsString()
  department?: string;

  @IsOptional()
  @IsString()
  designation?: string;

  @IsOptional()
  @IsString()
  doj?: string;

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
