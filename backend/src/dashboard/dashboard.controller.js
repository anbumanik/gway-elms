import 'reflect-metadata';
import { Controller, Get, Req, Bind, UseGuards } from '@nestjs/common';
import { DashboardService } from './dashboard.service';
import { JwtAuthGuard } from '../common/guards/jwt-auth.guard';

@Controller('dashboard')
@UseGuards(JwtAuthGuard)
export class DashboardController {
  constructor(dashboardService) {
    this.dashboardService = dashboardService;
  }

  @Get()
  @Bind(Req())
  async getDashboard(req) {
    return this.dashboardService.getDashboardData(req.user);
  }
}

Reflect.defineMetadata('design:paramtypes', [DashboardService], DashboardController);
