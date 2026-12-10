import { IsIn, IsNotEmpty, IsOptional, IsString } from 'class-validator';

export class ReviewLeaveRequestDto {
  @IsIn(['Approved', 'Rejected'], {
    message: 'Status must be Approved or Rejected',
  })
  @IsNotEmpty({ message: 'Status is required' })
  status: 'Approved' | 'Rejected';

  @IsOptional()
  @IsString()
  comments?: string;
}
