import {
  Body,
  Controller,
  Get,
  Patch,
  Post,
  Req,
  UseGuards,
} from '@nestjs/common';

import { JwtAuthGuard } from '../common/guards/jwt-auth.guard';
import type { AuthenticatedRequest } from '../common/interfaces/auth.interface';
import { AuthService, FormattedUser } from './auth.service';
import { ChangePasswordDto } from './dto/change-password.dto';
import { ForgotPasswordDto } from './dto/forgot-password.dto';
import { LoginDto } from './dto/login.dto';
import { RegisterDto } from './dto/register.dto';
import { UpdateProfileDto } from './dto/update-profile.dto';

@Controller('auth')
export class AuthController {
  constructor(private readonly authService: AuthService) {}

  @Post('register')
  async register(@Body() registerData: RegisterDto): Promise<{
    message: string;
    accessToken: string;
    user: FormattedUser;
  }> {
    return this.authService.register(registerData);
  }

  @Post('login')
  async login(@Body() loginData: LoginDto): Promise<{
    message: string;
    accessToken: string;
    user: FormattedUser;
  }> {
    return this.authService.login(loginData);
  }

  @Post('forgot-password')
  async forgotPassword(
    @Body() forgotPasswordData: ForgotPasswordDto,
  ): Promise<{ message: string }> {
    return this.authService.requestPasswordReset(forgotPasswordData.email);
  }

  @Get('profile')
  @UseGuards(JwtAuthGuard)
  async getProfile(@Req() req: AuthenticatedRequest): Promise<FormattedUser> {
    return this.authService.getProfile(req.user.userId);
  }

  @Patch('profile')
  @UseGuards(JwtAuthGuard)
  async updateProfile(
    @Req() req: AuthenticatedRequest,
    @Body() updateData: UpdateProfileDto,
  ): Promise<{ message: string; user: FormattedUser }> {
    return this.authService.updateProfile(req.user.userId, updateData);
  }

  @Patch('change-password')
  @UseGuards(JwtAuthGuard)
  async changePassword(
    @Req() req: AuthenticatedRequest,
    @Body() passwordData: ChangePasswordDto,
  ): Promise<{ message: string; user: FormattedUser }> {
    return this.authService.changePassword(req.user.userId, passwordData);
  }
}
