import 'reflect-metadata';
import {
  Controller,
  Post,
  Get,
  Patch,
  Bind,
  Body,
  Req,
  UseGuards,
} from '@nestjs/common';

import { AuthService } from './auth.service';
import { JwtAuthGuard } from '../common/guards/jwt-auth.guard';
import { RegisterDto } from './dto/register.dto';
import { LoginDto } from './dto/login.dto';
import { UpdateProfileDto } from './dto/update-profile.dto';
import { ChangePasswordDto } from './dto/change-password.dto';

@Controller('auth')
export class AuthController {
  constructor(authService) {
    this.authService = authService;
  }

  @Post('register')
  @Bind(Body())
  async register(registerData) {
    return this.authService.register(registerData);
  }

  @Post('login')
  @Bind(Body())
  async login(loginData) {
    return this.authService.login(loginData);
  }

  @Get('profile')
  @UseGuards(JwtAuthGuard)
  @Bind(Req())
  async getProfile(req) {
    return this.authService.getProfile(req.user.userId);
  }

  @Patch('profile')
  @UseGuards(JwtAuthGuard)
  @Bind(Req(), Body())
  async updateProfile(req, updateData) {
    return this.authService.updateProfile(req.user.userId, updateData);
  }

  @Patch('change-password')
  @UseGuards(JwtAuthGuard)
  @Bind(Req(), Body())
  async changePassword(req, passwordData) {
    return this.authService.changePassword(req.user.userId, passwordData);
  }
}

Reflect.defineMetadata('design:paramtypes', [AuthService], AuthController);
Reflect.defineMetadata('design:paramtypes', [RegisterDto], AuthController.prototype, 'register');
Reflect.defineMetadata('design:paramtypes', [LoginDto], AuthController.prototype, 'login');
Reflect.defineMetadata('design:paramtypes', [Object, UpdateProfileDto], AuthController.prototype, 'updateProfile');
Reflect.defineMetadata('design:paramtypes', [Object, ChangePasswordDto], AuthController.prototype, 'changePassword');
