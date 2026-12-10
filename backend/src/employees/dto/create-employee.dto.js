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

export class CreateEmployeeDto {
  @IsOptional()
  @IsString()
  employeeId;

  @IsString()
  @Matches(/^[A-Za-z\s]+$/, { message: 'Name must contain letters only' })
  @IsNotEmpty({ message: 'Employee name is required' })
  name;

  @IsEmail({}, { message: 'Enter a valid email address' })
  @IsNotEmpty({ message: 'Email is required' })
  email;

  @IsString()
  @Matches(/^[0-9]{10}$/, { message: 'Phone must be a 10-digit number' })
  @IsNotEmpty({ message: 'Phone number is required' })
  phone;

  @IsOptional()
  @IsIn(['EMPLOYEE', 'MANAGER'], {
    message: 'Role must be EMPLOYEE or MANAGER',
  })
  role;

  @IsString()
  @IsNotEmpty({ message: 'Department is required' })
  department;

  @IsString()
  @IsNotEmpty({ message: 'Designation is required' })
  designation;

  @IsString()
  @IsNotEmpty({ message: 'Date of joining is required' })
  doj;

  @IsOptional()
  @Type(() => Number)
  @IsNumber({}, { message: 'Leave balance must be a number' })
  @Min(0, { message: 'Leave balance cannot be negative' })
  leaveBalance;

  @IsOptional()
  @IsIn(['Active', 'Inactive', 'On Leave'], {
    message: 'Status must be Active, Inactive, or On Leave',
  })
  status;
}
