import { Module } from '@nestjs/common';
import { getModelToken } from '@nestjs/mongoose';

import { DashboardController } from './dashboard.controller';
import { DashboardService } from './dashboard.service';
import { EmployeesModule } from '../employees/employees.module';
import { LeaveRequestsModule } from '../leave-requests/leave-requests.module';

@Module({
  imports: [EmployeesModule, LeaveRequestsModule],
  controllers: [DashboardController],
  providers: [
    {
      provide: DashboardService,
      useFactory: (employeeModel, leaveRequestModel) =>
        new DashboardService(employeeModel, leaveRequestModel),
      inject: [getModelToken('Employee'), getModelToken('LeaveRequest')],
    },
  ],
})
export class DashboardModule {}
