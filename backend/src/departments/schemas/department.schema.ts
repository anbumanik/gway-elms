import mongoose, { HydratedDocument } from 'mongoose';

export type ActiveStatus = 'Active' | 'Inactive';

export interface Department {
  departmentCode: string;
  name: string;
  description: string;
  status: ActiveStatus;
  createdAt?: Date;
  updatedAt?: Date;
}

export type DepartmentDocument = HydratedDocument<Department>;

export const DepartmentSchema = new mongoose.Schema<Department>(
  {
    departmentCode: {
      type: String,
      required: true,
      unique: true,
      trim: true,
    },

    name: {
      type: String,
      required: true,
      unique: true,
      trim: true,
    },

    description: {
      type: String,
      required: true,
      trim: true,
    },

    status: {
      type: String,
      enum: ['Active', 'Inactive'],
      default: 'Active',
    },
  },
  {
    timestamps: true,
  },
);
