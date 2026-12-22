import { z } from 'zod';
import { profileLimits } from '../shared/fieldLimits.js';
import { durations, grades, subjects } from '../shared/lessonChoices.js';

const boundedText = (max) => z.string().trim().min(1).max(max);

export function parseBody(schema, body) {
  const result = schema.safeParse(body);
  return result.success ? result.data : null;
}

export const registerSchema = z
  .object({
    email: z.string().trim().toLowerCase().email().max(254),
    password: z
      .string()
      .min(12)
      .refine((value) => Buffer.byteLength(value, 'utf8') <= 72),
  })
  .strict();

export const loginSchema = z
  .object({
    email: z.string().trim().toLowerCase().email().max(254),
    password: z
      .string()
      .min(1)
      .max(72)
      .refine((value) => Buffer.byteLength(value, 'utf8') <= 72),
  })
  .strict();

export const profileSchema = z
  .object({
    name: boundedText(profileLimits.name),
    school: z.string().trim().max(profileLimits.school),
    subject: z.enum(['', ...subjects]),
    grade: z.enum(['', ...grades]),
    duration: z.enum(['', ...durations]),
  })
  .strict();

export const generationInputSchema = z
  .object({
    grade: z.enum(grades),
    subject: z.enum(subjects),
    topic: boundedText(120),
    subtopics: z.array(boundedText(120)).min(1).max(8),
    duration: z.enum(durations),
    instructions: z.string().trim().max(1000),
  })
  .strict();

export const generatedOutlineSchema = z
  .object({
    title: boundedText(120),
    grade: z.enum(grades),
    subject: z.enum(subjects),
    subtopics: z.array(boundedText(120)).min(1).max(8),
    duration: z.number().int().min(30).max(60),
    instructions: z.string().max(1000),
    objectives: z.array(boundedText(280)).min(1).max(10),
    materials: z.array(boundedText(120)).min(1).max(12),
    sections: z
      .array(
        z
          .object({
            title: boundedText(100),
            minutes: z.number().int().min(1).max(60),
            content: boundedText(1200),
          })
          .strict(),
      )
      .min(3)
      .max(8),
    assessment: z.array(boundedText(500)).min(1).max(10),
    homework: boundedText(1000),
  })
  .strict();