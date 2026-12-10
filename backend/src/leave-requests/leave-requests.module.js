import { Module } from '@nestjs/common';
import { MongooseModule, getModelToken } from '@nestjs/mongoose';

import { LeaveRequestsController } from './leave-requests.controller';
import { LeaveRequestsService } from './leave-requests.service';
import { LeaveRequestSchema } from './schemas/leave-request.schema';
import { EmployeesModule } from '../employees/employees.module';

@Module({
  imports: [
    MongooseModule.forFeature([
      { name: 'LeaveRequest', schema: LeaveRequestSchema },
    ]),
    EmployeesModule,
  ],
  controllers: [LeaveRequestsController],
  providers: [
    {
      provide: LeaveRequestsService,
      useFactory: (leaveRequestModel, employeeModel) =>
        new LeaveRequestsService(leaveRequestModel, employeeModel),
      inject: [getModelToken('LeaveRequest'), getModelToken('Employee')],
    },
  ],
  exports: [LeaveRequestsService, MongooseModule],
})
export class LeaveRequestsModule {}
