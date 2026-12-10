import mongoose, { HydratedDocument } from 'mongoose';

export type EmployeeRole = 'EMPLOYEE' | 'MANAGER';
export type EmployeeStatus = 'Active' | 'Inactive' | 'On Leave';

export interface Employee {
  employeeId: string;
  name: string;
  email: string;
  phone: string;
  role: EmployeeRole;
  department: string;
  designation: string;
  doj: string;
  leaveBalance: number;
  status: EmployeeStatus;
  createdAt?: Date;
  updatedAt?: Date;
}

export type EmployeeDocument = HydratedDocument<Employee>;

export const EmployeeSchema = new mongoose.Schema<Employee>(
  {
    employeeId: {
      type: String,
      required: true,
      unique: true,
      trim: true,
    },

    name: {
      type: String,
      required: true,
      trim: true,
    },

    email: {
      type: String,
      required: true,
      unique: true,
      lowercase: true,
      trim: true,
    },

    phone: {
      type: String,
      required: true,
      trim: true,
    },

    role: {
      type: String,
      enum: ['EMPLOYEE', 'MANAGER'],
      default: 'EMPLOYEE',
    },

    department: {
      type: String,
      required: true,
      trim: true,
    },

    designation: {
      type: String,
      required: true,
      trim: true,
    },

    doj: {
      type: String,
      required: true,
      trim: true,
    },

    leaveBalance: {
      type: Number,
      default: 20,
      min: 0,
    },

    status: {
      type: String,
      enum: ['Active', 'Inactive', 'On Leave'],
      default: 'Active',
    },
  },
  {
    timestamps: true,
  },
);
