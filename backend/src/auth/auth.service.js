import {
  Injectable,
  ConflictException,
  UnauthorizedException,
  NotFoundException,
  BadRequestException,
  ForbiddenException,
} from '@nestjs/common';
import * as bcrypt from 'bcrypt';

@Injectable()
export class AuthService {
  constructor(userModel, jwtService) {
    this.userModel = userModel;
    this.jwtService = jwtService;
  }

  // create default accounts on first run
    
  async onModuleInit() {
    const defaultAccounts = [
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
      const exists = await this.userModel.findOne({ email: account.email });
      if (!exists) {
        const hashedPassword = await bcrypt.hash(account.password, 10);
        await this.userModel.create({
          ...account,
          password: hashedPassword,
          isActive: true,
        });
      }
    }
  }

  // format user data for frontend

  formatUser(user) {
    return {
      id: user._id,
      name: user.name,
      email: user.email,
      phone: user.phone || '',
      department: user.department || '',
      designation: user.designation || '',
      role: user.role,
      isActive: user.isActive,
      isTemporaryPassword: Boolean(user.isTemporaryPassword),
      tempPasswordExpires: user.tempPasswordExpires || null,
    };
  }

  // register new user

  async register(registerData) {
    const { name, email, password, phone, department, designation, role } = registerData;
    const normalizedEmail = email.trim().toLowerCase();

    const existingUser = await this.userModel.findOne({ email: normalizedEmail });
    if (existingUser) {
      throw new ConflictException('Email already registered');
    }

    const hashedPassword = await bcrypt.hash(password, 10);

    const newUser = await this.userModel.create({
      name: name.trim(),
      email: normalizedEmail,
      password: hashedPassword,
      phone: phone || '',
      department: department || 'General',
      designation: designation || 'Employee',
      role: role || 'EMPLOYEE',
    });

    const payload = {
      sub: newUser._id.toString(),
      email: newUser.email,
      name: newUser.name,
      role: newUser.role,
    };

    const accessToken = this.jwtService.sign(payload);

    return {
      message: 'Registration successful',
      accessToken,
      user: this.formatUser(newUser),
    };
  }

  // user login

  async login(loginData) {
    const { email, password } = loginData;
    const normalizedEmail = email.trim().toLowerCase();

    const user = await this.userModel
      .findOne({ email: normalizedEmail })
      .select('+password');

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

    // block login if temp password expired (24 hours)
    if (user.isTemporaryPassword && user.tempPasswordExpires) {
      const now = new Date();
      if (now > new Date(user.tempPasswordExpires)) {
        throw new UnauthorizedException(
          'Your temporary password has expired (valid for 24 hours). Please contact your administrator.'
        );
      }
    }

    const payload = {
      sub: user._id.toString(),
      email: user.email,
      name: user.name,
      role: user.role,
    };

    const accessToken = this.jwtService.sign(payload);

    return {
      message: 'Login successful',
      accessToken,
      user: this.formatUser(user),
    };
  }

  // get user profile

  async getProfile(userId) {
    const user = await this.userModel.findById(userId);
    if (!user) {
      throw new NotFoundException('User not found');
    }

    return this.formatUser(user);
  }

  // update user profile

  async updateProfile(userId, updateData) {
    const user = await this.userModel.findById(userId);
    if (!user) {
      throw new NotFoundException('User not found');
    }

    if (user.role !== 'ADMIN') {
      throw new ForbiddenException('Only administrators can update personal profile details');
    }

    if (updateData.email) {
      const normalizedEmail = updateData.email.trim().toLowerCase();
      if (normalizedEmail !== user.email) {
        const emailExists = await this.userModel.findOne({ email: normalizedEmail });
        if (emailExists) {
          throw new ConflictException('Email is already in use');
        }
        user.email = normalizedEmail;
      }
    }

    if (updateData.name !== undefined) user.name = updateData.name.trim();
    if (updateData.phone !== undefined) user.phone = updateData.phone.trim();
    if (updateData.department !== undefined) user.department = updateData.department.trim();
    if (updateData.designation !== undefined) user.designation = updateData.designation.trim();

    await user.save();

    return {
      message: 'Profile updated successfully',
      user: this.formatUser(user),
    };
  }

  // change password and clear temp password flag

  async changePassword(userId, passwordData) {
    const { currentPassword, newPassword } = passwordData;

    const user = await this.userModel.findById(userId).select('+password');
    if (!user) {
      throw new NotFoundException('User not found');
    }

    const isMatch = await bcrypt.compare(currentPassword, user.password);
    if (!isMatch) {
      throw new BadRequestException('Current password is incorrect');
    }

    user.password = await bcrypt.hash(newPassword, 10);
    user.isTemporaryPassword = false;
    user.tempPasswordExpires = null;
    await user.save();

    return {
      message: 'Password updated successfully',
      user: this.formatUser(user),
    };
  }
}
