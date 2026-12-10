import mongoose, { HydratedDocument } from 'mongoose';
import { UserRole } from '../../common/interfaces/auth.interface';

export interface User {
  name: string;
  email: string;
  password: string;
  phone: string;
  department: string;
  designation: string;
  role: UserRole;
  isActive: boolean;
  isTemporaryPassword: boolean;
  tempPasswordExpires: Date | null;
  createdAt?: Date;
  updatedAt?: Date;
}

export type UserDocument = HydratedDocument<User>;

export const UserSchema = new mongoose.Schema<User>(
  {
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

    password: {
      type: String,
      required: true,
      select: false,
    },

    phone: {
      type: String,
      default: '',
      trim: true,
    },

    department: {
      type: String,
      default: 'Administration',
      trim: true,
    },

    designation: {
      type: String,
      default: 'Employee',
      trim: true,
    },

    role: {
      type: String,
      enum: ['ADMIN', 'MANAGER', 'EMPLOYEE'],
      default: 'EMPLOYEE',
    },

    isActive: {
      type: Boolean,
      default: true,
    },

    isTemporaryPassword: {
      type: Boolean,
      default: false,
    },

    tempPasswordExpires: {
      type: Date,
      default: null,
    },
  },
  {
    timestamps: true,
  },
);
