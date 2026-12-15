import {
  BadRequestException,
  ConflictException,
  ForbiddenException,
  Injectable,
  NotFoundException,
  OnModuleInit,
  UnauthorizedException,
} from '@nestjs/common';
import { JwtService } from '@nestjs/jwt';
import type { User } from '@prisma/client';
import * as bcrypt from 'bcrypt';
import { JwtPayload, UserRole } from '../common/interfaces/auth.interface';
import { PrismaService } from '../prisma/prisma.service';
import { ChangePasswordDto } from './dto/change-password.dto';
import { LoginDto } from './dto/login.dto';
import { RegisterDto } from './dto/register.dto';
import { UpdateProfileDto } from './dto/update-profile.dto';

export interface FormattedUser {
  id: string;
  name: string;
  email: string;
  phone: string;
  department: string;
  designation: string;
  role: UserRole;
  isActive: boolean;
  isTemporaryPassword: boolean;
  tempPasswordExpires: Date | null;
}

@Injectable()
export class AuthService implements OnModuleInit {
  constructor(
    private readonly prisma: PrismaService,
    private readonly jwtService: JwtService,
  ) {}

  async onModuleInit(): Promise<void> {
    const defaultAccounts: Array<{
      name: string;
      email: string;
      password: string;
      phone: string;
      department: string;
      designation: string;
      role: UserRole;
    }> = [
      {
        name: 'Admin User',
        email: 'admin@elms.com',
        password: 'admin123',
        phone: '9876543210',
        department: 'Administration',
        designation: 'HR Admin',
        role: 'ADMIN',
      },
      {
        name: 'Manager User',
        email: 'manager@elms.com',
        password: 'manager123',
        phone: '9876543214',
        department: 'Development',
        designation: 'Engineering Manager',
        role: 'MANAGER',
      },
      {
        name: 'Employee User',
        email: 'employee@elms.com',
        password: 'employee123',
        phone: '9876543215',
        department: 'Development',
        designation: 'Software Engineer',
        role: 'EMPLOYEE',
      },
    ];

    for (const account of defaultAccounts) {
      const exists = await this.prisma.user.findUnique({
        where: { email: account.email },
      });
      if (!exists) {
        const hashedPassword = await bcrypt.hash(account.password, 10);
        await this.prisma.user.create({
          data: {
            ...account,
            password: hashedPassword,
            isActive: true,
          },
        });
      }
    }
  }

  formatUser(user: User): FormattedUser {
    return {
      id: user.id,
      name: user.name,
      email: user.email,
      phone: user.phone || '',
      department: user.department || '',
      designation: user.designation || '',
      role: user.role as UserRole,
      isActive: user.isActive,
      isTemporaryPassword: Boolean(user.isTemporaryPassword),
      tempPasswordExpires: user.tempPasswordExpires || null,
    };
  }

  async register(registerData: RegisterDto): Promise<{
    message: string;
    accessToken: string;
    user: FormattedUser;
  }> {
    const { name, email, password, phone, department, designation, role } =
      registerData;
    const normalizedEmail = email.trim().toLowerCase();

    const existingUser = await this.prisma.user.findUnique({
      where: { email: normalizedEmail },
    });
    if (existingUser) {
      throw new ConflictException('Email already registered');
    }

    const hashedPassword = await bcrypt.hash(password, 10);

    const newUser = await this.prisma.user.create({
      data: {
        name: name.trim(),
        email: normalizedEmail,
        password: hashedPassword,
        phone: phone || '',
        department: department || 'General',
        designation: designation || 'Employee',
        role: role || 'EMPLOYEE',
      },
    });

    const payload: JwtPayload = {
      sub: newUser.id,
      email: newUser.email,
      name: newUser.name,
      role: newUser.role as UserRole,
    };

    const accessToken = this.jwtService.sign(payload);

    return {
      message: 'Registration successful',
      accessToken,
      user: this.formatUser(newUser),
    };
  }

  async login(loginData: LoginDto): Promise<{
    message: string;
    accessToken: string;
    user: FormattedUser;
  }> {
    const { email, password } = loginData;
    const normalizedEmail = email.trim().toLowerCase();

    const user = await this.prisma.user.findUnique({
      where: { email: normalizedEmail },
    });

    if (!user) {
      throw new UnauthorizedException('Invalid email or password');
    }

    if (!user.isActive) {
      throw new UnauthorizedException('Your account is inactive');
    }

    const isPasswordValid = await bcrypt.compare(password, user.password);
    if (!isPasswordValid) {
      throw new UnauthorizedException('Invalid email or password');
    }

    if (
      user.isTemporaryPassword &&
      (!user.tempPasswordExpires || new Date() > user.tempPasswordExpires)
    ) {
      throw new UnauthorizedException(
        'Your temporary password has expired (valid for 24 hours). Please contact your administrator.',
      );
    }

    const payload: JwtPayload = {
      sub: user.id,
      email: user.email,
      name: user.name,
      role: user.role as UserRole,
    };

    const accessToken = this.jwtService.sign(payload);

    return {
      message: 'Login successful',
      accessToken,
      user: this.formatUser(user),
    };
  }

  async requestPasswordReset(email: string): Promise<{ message: string }> {
    const normalizedEmail = email.trim().toLowerCase();
    const user = await this.prisma.user.findUnique({
      where: { email: normalizedEmail },
    });

    if (user && ['EMPLOYEE', 'MANAGER'].includes(user.role) && user.isActive) {
      const existingRequest = await this.prisma.passwordResetRequest.findFirst({
        where: { userId: user.id, status: 'Pending' },
      });

      if (!existingRequest) {
        await this.prisma.passwordResetRequest.create({
          data: {
            userId: user.id,
            name: user.name,
            email: user.email,
          },
        });
      }
    }

    return {
      message:
        'If this email belongs to an active employee account, an administrator has been notified.',
    };
  }

  async getProfile(userId: string): Promise<FormattedUser> {
    const user = await this.prisma.user.findUnique({
      where: { id: userId },
    });
    if (!user) {
      throw new NotFoundException('User not found');
    }

    return this.formatUser(user);
  }

  async updateProfile(
    userId: string,
    updateData: UpdateProfileDto,
  ): Promise<{ message: string; user: FormattedUser }> {
    const user = await this.prisma.user.findUnique({
      where: { id: userId },
    });
    if (!user) {
      throw new NotFoundException('User not found');
    }

    if (user.role !== 'ADMIN') {
      throw new ForbiddenException(
        'Only administrators can update personal profile details',
      );
    }

    let nextEmail = user.email;
    if (updateData.email) {
      const normalizedEmail = updateData.email.trim().toLowerCase();
      if (normalizedEmail !== user.email) {
        const emailExists = await this.prisma.user.findUnique({
          where: { email: normalizedEmail },
        });
        if (emailExists) {
          throw new ConflictException('Email is already in use');
        }
        nextEmail = normalizedEmail;
      }
    }

    const updatedUser = await this.prisma.user.update({
      where: { id: userId },
      data: {
        email: nextEmail,
        name:
          updateData.name !== undefined ? updateData.name.trim() : user.name,
        phone:
          updateData.phone !== undefined ? updateData.phone.trim() : user.phone,
        department:
          updateData.department !== undefined
            ? updateData.department.trim()
            : user.department,
        designation:
          updateData.designation !== undefined
            ? updateData.designation.trim()
            : user.designation,
      },
    });

    return {
      message: 'Profile updated successfully',
      user: this.formatUser(updatedUser),
    };
  }

  async changePassword(
    userId: string,
    passwordData: ChangePasswordDto,
  ): Promise<{ message: string; user: FormattedUser }> {
    const { currentPassword, newPassword } = passwordData;

    const user = await this.prisma.user.findUnique({
      where: { id: userId },
    });
    if (!user) {
      throw new NotFoundException('User not found');
    }

    const isMatch = await bcrypt.compare(currentPassword, user.password);
    if (!isMatch) {
      throw new BadRequestException('Current password is incorrect');
    }

    const hashedPassword = await bcrypt.hash(newPassword, 10);

    const updatedUser = await this.prisma.user.update({
      where: { id: userId },
      data: {
        password: hashedPassword,
        isTemporaryPassword: false,
        tempPasswordExpires: null,
        previousPasswordHash: null,
      },
    });

    return {
      message: 'Password updated successfully',
      user: this.formatUser(updatedUser),
    };
  }
}
