import mongoose, { HydratedDocument, Types } from 'mongoose';

export type LeaveRequestStatus =
  | 'Pending'
  | 'Approved'
  | 'Rejected'
  | 'Cancelled';

export interface LeaveRequest {
  userId: Types.ObjectId | null;
  employeeRef: Types.ObjectId | null;
  employeeId: string;
  employeeName: string;
  leaveType: string;
  fromDate: string;
  toDate: string;
  days: number;
  reason: string;
  status: LeaveRequestStatus;
  comments: string;
  reviewedBy: string;
  reviewedAt: Date | null;
  createdAt?: Date;
  updatedAt?: Date;
}

export type LeaveRequestDocument = HydratedDocument<LeaveRequest>;

export const LeaveRequestSchema = new mongoose.Schema<LeaveRequest>(
  {
    userId: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'User',
      default: null,
    },

    employeeRef: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'Employee',
      default: null,
    },

    employeeId: {
      type: String,
      default: '',
      trim: true,
    },

    employeeName: {
      type: String,
      required: true,
      trim: true,
    },

    leaveType: {
      type: String,
      required: true,
      trim: true,
    },

    fromDate: {
      type: String,
      required: true,
      trim: true,
    },

    toDate: {
      type: String,
      required: true,
      trim: true,
    },

    days: {
      type: Number,
      required: true,
      min: 1,
    },

    reason: {
      type: String,
      required: true,
      trim: true,
    },

    status: {
      type: String,
      enum: ['Pending', 'Approved', 'Rejected', 'Cancelled'],
      default: 'Pending',
    },

    comments: {
      type: String,
      default: '',
      trim: true,
    },

    reviewedBy: {
      type: String,
      default: '',
      trim: true,
    },

    reviewedAt: {
      type: Date,
      default: null,
    },
  },
  {
    timestamps: true,
  },
);
