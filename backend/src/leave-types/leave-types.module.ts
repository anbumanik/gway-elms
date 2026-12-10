import { Module } from '@nestjs/common';
import { MongooseModule } from '@nestjs/mongoose';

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
  providers: [LeaveTypesService],
  exports: [LeaveTypesService, MongooseModule],
})
export class LeaveTypesModule {}
