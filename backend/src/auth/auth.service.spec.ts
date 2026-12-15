jest.mock('@nestjs/common', () => ({
  BadRequestException: class BadRequestException extends Error {},
  ConflictException: class ConflictException extends Error {},
  ForbiddenException: class ForbiddenException extends Error {},
  Injectable: () => () => undefined,
  NotFoundException: class NotFoundException extends Error {},
  OnModuleInit: class {},
  UnauthorizedException: class UnauthorizedException extends Error {},
}));
jest.mock('@nestjs/jwt', () => ({
  JwtService: class JwtService {},
}));
jest.mock('../prisma/prisma.service', () => ({
  PrismaService: class PrismaService {},
}));

import { JwtService } from '@nestjs/jwt';
import { PrismaService } from '../prisma/prisma.service';
import { AuthService } from './auth.service';

describe('AuthService.requestPasswordReset', () => {
  it('creates an admin request for an active employee without revealing account existence', async () => {
    const user = {
      id: 'user-1',
      name: 'Karthik Rajan',
      email: 'karthik@elms.com',
      role: 'EMPLOYEE',
      isActive: true,
    };
    const prisma = {
      user: { findUnique: jest.fn().mockResolvedValue(user) },
      passwordResetRequest: {
        findFirst: jest.fn().mockResolvedValue(null),
        create: jest.fn().mockResolvedValue({}),
      },
    } as unknown as PrismaService;
    const service = new AuthService(prisma, {} as JwtService);

    const result = await service.requestPasswordReset(' Karthik@elms.com ');

    expect(prisma.passwordResetRequest.create).toHaveBeenCalledWith({
      data: {
        userId: 'user-1',
        name: 'Karthik Rajan',
        email: 'karthik@elms.com',
      },
    });
    expect(result.message).toContain(
      'If this email belongs to an active employee account',
    );
  });

  it('returns the same response for unknown emails', async () => {
    const prisma = {
      user: { findUnique: jest.fn().mockResolvedValue(null) },
      passwordResetRequest: { findFirst: jest.fn(), create: jest.fn() },
    } as unknown as PrismaService;
    const service = new AuthService(prisma, {} as JwtService);

    const result = await service.requestPasswordReset('unknown@example.com');

    expect(prisma.passwordResetRequest.create).not.toHaveBeenCalled();
    expect(result.message).toContain(
      'If this email belongs to an active employee account',
    );
  });
});
