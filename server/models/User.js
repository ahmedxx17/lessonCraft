import mongoose from 'mongoose';
import { durations, grades, subjects } from '../../shared/lessonChoices.js';

const profileSchema = new mongoose.Schema(
  {
    name: { type: String, default: '', maxlength: 80 },
    school: { type: String, default: '', maxlength: 120 },
    subject: {
      type: String,
      enum: ['', ...subjects],
      default: '',
    },
    grade: { type: String, enum: ['', ...grades], default: '' },
    duration: { type: String, enum: ['', ...durations], default: '' },
  },
  { _id: false, strict: 'throw' },
);

const userSchema = new mongoose.Schema(
  {
    email: {
      type: String,
      required: true,
      unique: true,
      lowercase: true,
      trim: true,
      maxlength: 254,
    },
    passwordHash: { type: String, required: true, select: false },
    profile: { type: profileSchema, default: () => ({}) },
  },
  { timestamps: true, strict: 'throw', versionKey: false },
);

export const User = mongoose.model('User', userSchema);