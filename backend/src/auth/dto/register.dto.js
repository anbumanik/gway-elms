import { IsEmail, IsIn, IsNotEmpty, IsOptional, IsString, Matches, MinLength } from 'class-validator';

export class RegisterDto {
  @IsString()
  @Matches(/^[A-Za-z\s]+$/, { message: 'Name must contain letters only' })
  @IsNotEmpty({ message: 'Name is required' })
  name;

  @IsEmail({}, { message: 'Please enter a valid email' })
  @IsNotEmpty({ message: 'Email is required' })
  email;

  @IsString()
  @MinLength(6, { message: 'Password must be at least 6 characters' })
  @IsNotEmpty({ message: 'Password is required' })
  password;

  @IsOptional()
  @IsIn(['ADMIN', 'MANAGER', 'EMPLOYEE'], {
    message: 'Role must be ADMIN, MANAGER, or EMPLOYEE',
  })
  role;

  @IsOptional()
  @IsString()
  phone;

  @IsOptional()
  @IsString()
  department;

  @IsOptional()
  @IsString()
  designation;
}
