import { IsBoolean } from 'class-validator';

export class ToggleTemporaryPasswordDto {
  @IsBoolean()
  enabled: boolean;
}
