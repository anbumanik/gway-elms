import { Module } from '@nestjs/common';
import { MongooseModule, getModelToken } from '@nestjs/mongoose';

import { DepartmentsController } from './departments.controller';
import { DepartmentsService } from './departments.service';
import { DepartmentSchema } from './schemas/department.schema';

@Module({
  imports: [
    MongooseModule.forFeature([
      { name: 'Department', schema: DepartmentSchema },
    ]),
  ],
  controllers: [DepartmentsController],
  providers: [
    {
      provide: DepartmentsService,
      useFactory: (departmentModel) => new DepartmentsService(departmentModel),
      inject: [getModelToken('Department')],
    },
  ],
  exports: [DepartmentsService, MongooseModule],
})
export class DepartmentsModule {}
