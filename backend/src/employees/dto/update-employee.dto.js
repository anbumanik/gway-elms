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

export class UpdateEmployeeDto {
  @IsOptional()
  @IsString()
  employeeId;

  @IsOptional()
  @IsString()
  @Matches(/^[A-Za-z\s]+$/, { message: 'Name must contain letters only' })
  name;

  @IsOptional()
  @IsEmail({}, { message: 'Enter a valid email address' })
  email;

  @IsOptional()
  @IsString()
  @Matches(/^[0-9]{10}$/, { message: 'Phone must be a 10-digit number' })
  phone;

  @IsOptional()
  @IsIn(['EMPLOYEE', 'MANAGER'], {
    message: 'Role must be EMPLOYEE or MANAGER',
  })
  role;

  @IsOptional()
  @IsString()
  department;

  @IsOptional()
  @IsString()
  designation;

  @IsOptional()
  @IsString()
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
