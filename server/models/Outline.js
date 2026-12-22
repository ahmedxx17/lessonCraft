import mongoose from 'mongoose';
import { lessonLimits } from '../../shared/fieldLimits.js';
import { durations, grades, subjects } from '../../shared/lessonChoices.js';

const sectionSchema = new mongoose.Schema(
  {
    title: { type: String, required: true, maxlength: lessonLimits.sectionTitle },
    minutes: { type: Number, required: true, min: 1, max: lessonLimits.sectionMinutes },
    content: { type: String, required: true, maxlength: lessonLimits.sectionContent },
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
    title: { type: String, required: true, maxlength: lessonLimits.title },
    grade: { type: String, enum: grades, required: true },
    subject: {
      type: String,
      enum: subjects,
      required: true,
    },
    subtopics: { type: [{ type: String, maxlength: lessonLimits.subtopic }], required: true },
    duration: { type: Number, enum: durations.map(Number), required: true },
    instructions: { type: String, maxlength: lessonLimits.instructions, default: '' },
    objectives: { type: [{ type: String, maxlength: lessonLimits.objective }], required: true },
    materials: { type: [{ type: String, maxlength: lessonLimits.material }], required: true },
    sections: { type: [sectionSchema], required: true },
    assessment: { type: [{ type: String, maxlength: lessonLimits.assessment }], required: true },
    homework: { type: String, required: true, maxlength: lessonLimits.homework },
  },
  { timestamps: true, strict: 'throw', versionKey: false },
);

outlineSchema.index({ owner: 1, createdAt: -1 });

export const Outline = mongoose.model('Outline', outlineSchema);