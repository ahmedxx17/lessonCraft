import mongoose from 'mongoose';

const profileSchema = new mongoose.Schema(
  {
    name: { type: String, default: '', maxlength: 80 },
    school: { type: String, default: '', maxlength: 120 },
    subject: {
      type: String,
      enum: ['', 'Biology', 'Chemistry', 'Physics', 'Mathematics', 'English'],
      default: '',
    },
    grade: { type: String, enum: ['', '9', '10'], default: '' },
    duration: { type: String, enum: ['', '30', '40', '45', '60'], default: '' },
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