import { Injectable } from '@nestjs/common';
import { AuthGuard } from '@nestjs/passport';

// PROTECT ROUTES USING JWT AUTHENTICATION
@Injectable()
export class JwtAuthGuard extends AuthGuard('jwt') {}
