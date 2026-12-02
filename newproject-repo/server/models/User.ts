import { Schema, model, Document } from 'mongoose';
import type { UserRole, StaffDetails } from '../../types';

export interface UserDocument extends Document {
  name: string;
  email: string;
  passwordHash: string;
  role: UserRole;
  phone?: string;
  address?: string;
  staffDetails?: StaffDetails;
  createdAt: number;
}

const StaffDetailsSchema = new Schema(
  {
    position: { type: String, default: 'Server' },
    shift: { type: String, enum: ['Morning', 'Evening', 'Full-Day'], default: 'Full-Day' },
    phone: { type: String, default: '' },
    status: { type: String, enum: ['active', 'on-leave', 'inactive'], default: 'active' },
    joinedAt: { type: Number, default: Date.now },
  },
  { _id: false }
);

const UserSchema = new Schema({
  name: { type: String, required: true, trim: true },
  email: { type: String, required: true, unique: true, lowercase: true, trim: true },
  passwordHash: { type: String, required: true },
  role: { type: String, enum: ['customer', 'staff', 'admin'], default: 'customer', required: true },
  phone: { type: String, trim: true, default: '' },
  address: { type: String, trim: true, default: '' },
  staffDetails: { type: StaffDetailsSchema, default: undefined },
  createdAt: { type: Number, default: Date.now },
});

UserSchema.set('toJSON', {
  virtuals: true,
  versionKey: false,
  transform: (_doc, ret: any) => {
    ret.id = ret._id.toString();
    delete ret._id;
    delete ret.passwordHash;
  },
});

export const UserModel = model<UserDocument>('User', UserSchema);

