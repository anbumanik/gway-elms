import { Module } from '@nestjs/common';

import { EmployeesModule } from '../employees/employees.module';
import { LeaveRequestsModule } from '../leave-requests/leave-requests.module';
import { DashboardController } from './dashboard.controller';
import { DashboardService } from './dashboard.service';

@Module({
  imports: [EmployeesModule, LeaveRequestsModule],
  controllers: [DashboardController],
  providers: [DashboardService],
})
export class DashboardModule {}
