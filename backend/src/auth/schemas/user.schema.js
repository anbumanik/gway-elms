import mongoose from 'mongoose';

const UserSchema = new mongoose.Schema(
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

export { UserSchema };
