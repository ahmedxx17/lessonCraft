import { z } from 'zod';
import { lessonLimits, profileLimits, registrationPasswordMinLength } from '../shared/fieldLimits.js';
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
      .min(registrationPasswordMinLength)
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
    topic: boundedText(lessonLimits.title),
    subtopics: z.array(boundedText(lessonLimits.subtopic)).min(1).max(lessonLimits.subtopicCount),
    duration: z.enum(durations),
    instructions: z.string().trim().max(lessonLimits.instructions),
  })
  .strict();

export const generatedOutlineSchema = z
  .object({
    title: boundedText(lessonLimits.title),
    grade: z.enum(grades),
    subject: z.enum(subjects),
    subtopics: z.array(boundedText(lessonLimits.subtopic)).min(1).max(lessonLimits.subtopicCount),
    duration: z.number().int().min(30).max(60),
    instructions: z.string().max(lessonLimits.instructions),
    objectives: z.array(boundedText(lessonLimits.objective)).min(1).max(10),
    materials: z.array(boundedText(lessonLimits.material)).min(1).max(12),
    sections: z
      .array(
        z
          .object({
            title: boundedText(lessonLimits.sectionTitle),
            minutes: z.number().int().min(1).max(lessonLimits.sectionMinutes),
            content: boundedText(lessonLimits.sectionContent),
          })
          .strict(),
      )
      .min(3)
      .max(8),
    assessment: z.array(boundedText(lessonLimits.assessment)).min(1).max(10),
    homework: boundedText(lessonLimits.homework),
  })
  .strict();