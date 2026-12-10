import mongoose, { HydratedDocument } from 'mongoose';
import type { ActiveStatus } from '../../departments/schemas/department.schema';

export interface LeaveType {
  name: string;
  maxDays: number;
  description: string;
  status: ActiveStatus;
  createdAt?: Date;
  updatedAt?: Date;
}

export type LeaveTypeDocument = HydratedDocument<LeaveType>;

export const LeaveTypeSchema = new mongoose.Schema<LeaveType>(
  {
    name: {
      type: String,
      required: true,
      unique: true,
      trim: true,
    },

    maxDays: {
      type: Number,
      required: true,
      min: 1,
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
