import { Module } from '@nestjs/common';
import { MongooseModule, getModelToken } from '@nestjs/mongoose';
import { PassportModule } from '@nestjs/passport';
import { JwtModule, JwtService } from '@nestjs/jwt';
import { ConfigModule, ConfigService } from '@nestjs/config';

import { AuthController } from './auth.controller';
import { AuthService } from './auth.service';
import { JwtStrategy } from './jwt.strategy';
import { UserSchema } from './schemas/user.schema';

@Module({
  imports: [
    PassportModule.register({ defaultStrategy: 'jwt' }),

    JwtModule.registerAsync({
      imports: [ConfigModule],
      inject: [ConfigService],
      useFactory: (configService) => ({
        secret:
          configService.get('JWT_SECRET') ||
          'employee_leave_management_secret_change_later',
        signOptions: {
          expiresIn: configService.get('JWT_EXPIRES_IN') || '1d',
        },
      }),
    }),

    MongooseModule.forFeature([{ name: 'User', schema: UserSchema }]),
  ],

  controllers: [AuthController],

  providers: [
    JwtStrategy,
    {
      provide: AuthService,
      useFactory: (userModel, jwtService) => {
        return new AuthService(userModel, jwtService);
      },
      inject: [getModelToken('User'), JwtService],
    },
  ],

  exports: [AuthService, PassportModule, JwtModule],
})
export class AuthModule {}
