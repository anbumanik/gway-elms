import { IsEmail, IsOptional, IsString, Matches } from 'class-validator';

export class UpdateProfileDto {
  @IsOptional()
  @IsString()
  @Matches(/^[A-Za-z\s]+$/, { message: 'Name must contain letters only' })
  name;

  @IsOptional()
  @IsEmail({}, { message: 'Please enter a valid email' })
  email;

  @IsOptional()
  @IsString()
  @Matches(/^[0-9]{10}$/, { message: 'Phone must be a 10-digit number' })
  phone;

  @IsOptional()
  @IsString()
  department;

  @IsOptional()
  @IsString()
  designation;
}
