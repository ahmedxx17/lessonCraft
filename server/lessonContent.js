import { z } from 'zod';
import { generatedOutlineSchema } from './validation.js';

const contentSchema = generatedOutlineSchema.pick({
  objectives: true,
  materials: true,
  sections: true,
  assessment: true,
  homework: true,
});

export const lessonResponseSchema = z.toJSONSchema(contentSchema, {
  override({ jsonSchema }) {
    // Gemini accepts length guidance in descriptions. Zod enforces the actual limits.
    if (jsonSchema.type === 'string') {
      jsonSchema.description = `Nonempty text, at most ${jsonSchema.maxLength} characters.`;
      delete jsonSchema.minLength;
      delete jsonSchema.maxLength;
    }
  },
});
delete lessonResponseSchema.$schema;

export function parseLesson(selection, content) {
  // Use the teacher's validated choices even if the model echoes them in another format.
  return generatedOutlineSchema.safeParse({
    ...content,
    title: selection.topic,
    grade: selection.grade,
    subject: selection.subject,
    subtopics: selection.subtopics,
    duration: Number(selection.duration),
    instructions: selection.instructions,
  });
}
