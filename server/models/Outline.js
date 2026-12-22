import mongoose from 'mongoose';
import { durations, grades, subjects } from '../../shared/lessonChoices.js';

const sectionSchema = new mongoose.Schema(
  {
    title: { type: String, required: true, maxlength: 100 },
    minutes: { type: Number, required: true, min: 1, max: 60 },
    content: { type: String, required: true, maxlength: 1200 },
  },
  { _id: false, strict: 'throw' },
);

const outlineSchema = new mongoose.Schema(
  {
    owner: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'User',
      required: true,
      index: true,
    },
    title: { type: String, required: true, maxlength: 120 },
    grade: { type: String, enum: grades, required: true },
    subject: {
      type: String,
      enum: subjects,
      required: true,
    },
    subtopics: { type: [{ type: String, maxlength: 120 }], required: true },
    duration: { type: Number, enum: durations.map(Number), required: true },
    instructions: { type: String, maxlength: 1000, default: '' },
    objectives: { type: [{ type: String, maxlength: 280 }], required: true },
    materials: { type: [{ type: String, maxlength: 120 }], required: true },
    sections: { type: [sectionSchema], required: true },
    assessment: { type: [{ type: String, maxlength: 500 }], required: true },
    homework: { type: String, required: true, maxlength: 1000 },
  },
  { timestamps: true, strict: 'throw', versionKey: false },
);

outlineSchema.index({ owner: 1, createdAt: -1 });

export const Outline = mongoose.model('Outline', outlineSchema);