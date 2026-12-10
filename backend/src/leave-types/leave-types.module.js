import { Module } from '@nestjs/common';
import { MongooseModule, getModelToken } from '@nestjs/mongoose';

import { LeaveTypesController } from './leave-types.controller';
import { LeaveTypesService } from './leave-types.service';
import { LeaveTypeSchema } from './schemas/leave-type.schema';

@Module({
  imports: [
    MongooseModule.forFeature([
      { name: 'LeaveType', schema: LeaveTypeSchema },
    ]),
  ],
  controllers: [LeaveTypesController],
  providers: [
    {
      provide: LeaveTypesService,
      useFactory: (leaveTypeModel) => new LeaveTypesService(leaveTypeModel),
      inject: [getModelToken('LeaveType')],
    },
  ],
  exports: [LeaveTypesService, MongooseModule],
})
export class LeaveTypesModule {}
