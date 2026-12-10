import { IsIn, IsNotEmpty, IsOptional, IsString } from 'class-validator';

export class CreateDepartmentDto {
  @IsOptional()
  @IsString()
  departmentCode;

  @IsString()
  @IsNotEmpty({ message: 'Department name is required' })
  name;

  @IsString()
  @IsNotEmpty({ message: 'Description is required' })
  description;

  @IsOptional()
  @IsIn(['Active', 'Inactive'], { message: 'Status must be Active or Inactive' })
  status;
}
