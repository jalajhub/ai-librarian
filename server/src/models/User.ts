import mongoose, { Schema, model } from 'mongoose';
import type { UserRole } from '../types';

export interface IUserDocument extends mongoose.Document {
  name: string;
  email: string;
  passwordHash: string;
  department: string;
  role: UserRole;
  avatar: string;
  joinedDate: string;
}

const userSchema = new Schema<IUserDocument>({
  id: { type: String, required: true, unique: true, trim: true },
  name: { type: String, required: true, trim: true },
  email: { type: String, required: true, unique: true, lowercase: true, trim: true },
  passwordHash: { type: String, required: true },
  department: { type: String, required: true, trim: true },
  role: { type: String, enum: ['Employee', 'Book Owner', 'Library Admin'], default: 'Employee' },
  avatar: { type: String, default: 'U' },
  joinedDate: { type: String, required: true }
}, { timestamps: true });

const User = model<IUserDocument>('User', userSchema);

export default User;
