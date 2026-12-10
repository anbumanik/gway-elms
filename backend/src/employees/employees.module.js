import { Module } from '@nestjs/common';
import { MongooseModule, getModelToken } from '@nestjs/mongoose';

import { EmployeesController } from './employees.controller';
import { EmployeesService } from './employees.service';
import { EmployeeSchema } from './schemas/employee.schema';
import { UserSchema } from '../auth/schemas/user.schema';

@Module({
  imports: [
    MongooseModule.forFeature([
      { name: 'Employee', schema: EmployeeSchema },
      { name: 'User', schema: UserSchema },
    ]),
  ],
  controllers: [EmployeesController],
  providers: [
    {
      provide: EmployeesService,
      useFactory: (employeeModel, userModel) =>
        new EmployeesService(employeeModel, userModel),
      inject: [getModelToken('Employee'), getModelToken('User')],
    },
  ],
  exports: [EmployeesService, MongooseModule],
})
export class EmployeesModule {}
