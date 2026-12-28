import express from 'express';
import rateLimit from 'express-rate-limit';
import { GoogleGenAI } from '@google/genai';
import { curriculum } from '../../src/data/curriculum.js';
import { config } from '../config.js';
import { requireAuth } from '../middleware/security.js';
import { Outline } from '../models/Outline.js';
import { publicOutline } from '../publicData.js';
import { lessonResponseSchema, parseLesson } from '../lessonContent.js';
import { generationInputSchema, parseBody } from '../validation.js';

const router = express.Router();
const generationLimiter = rateLimit({
  windowMs: 60 * 60_000,
  limit: 6,
  standardHeaders: true,
  legacyHeaders: false,
  message: { error: 'Generation limit reached. Try again later.' },
});
const gemini = config.GEMINI_API_KEY ? new GoogleGenAI({ apiKey: config.GEMINI_API_KEY }) : null;

function selectionIsValid(selection) {
  const topics = curriculum[selection.grade]?.[selection.subject];
  const validSubtopics = topics?.[selection.topic];
  return (
    Array.isArray(validSubtopics) &&
    selection.subtopics.every((subtopic) => validSubtopics.includes(subtopic))
  );
}

function makePrompt(selection) {
  return [
    'Create a practical lesson outline for a teacher. Return JSON only.',
    `Grade: ${selection.grade}`,
    `Subject: ${selection.subject}`,
    `Topic: ${selection.topic}`,
    `Subtopics: ${JSON.stringify(selection.subtopics)}`,
    `Duration in minutes: ${selection.duration}`,
    `Teacher notes: ${JSON.stringify(selection.instructions)}`,
    'Return only objectives, materials, sections, assessment and homework. Do not repeat the lesson settings.',
    'Use short strings for each objective, material and assessment question. Homework is one string.',
    'Plan 3 to 8 sections with a title, integer minutes and concise teaching content.',
    `Check that section minutes add up to exactly ${selection.duration} before returning the lesson.`,
  ].join('\n');
}

router.post('/generate', requireAuth, generationLimiter, async (request, response) => {
  const selection = parseBody(generationInputSchema, request.body);
  if (!selection || !selectionIsValid(selection)) {
    return response.status(400).json({ error: 'Choose a valid class, subject, topic, and subtopic.' });
  }
  if (!gemini) return response.status(503).json({ error: 'Lesson generation is not configured.' });

  let generatedData;
  let stage = 'Gemini request';
  try {
    const result = await gemini.models.generateContent({
      model: config.GEMINI_MODEL,
      contents: makePrompt(selection),
      config: { responseMimeType: 'application/json', responseJsonSchema: lessonResponseSchema },
    });
    stage = 'reading Gemini response';
    const text = result.text ?? '';
    stage = text.trim() ? 'invalid JSON' : 'empty response';
    generatedData = JSON.parse(text);
  } catch (error) {
    if (config.NODE_ENV === 'development') {
      const status = Number.isInteger(error?.status) ? error.status : 'n/a';
      const code = error?.cause?.code ?? error?.code;
      const reason = ['API_KEY_INVALID', 'API_KEY_EXPIRED', 'RESOURCE_EXHAUSTED',
        'PERMISSION_DENIED', 'NOT_FOUND', 'UNAVAILABLE', 'INVALID_ARGUMENT']
        .find((value) => error?.message?.includes(value));
      const network = ['ENOTFOUND', 'ETIMEDOUT', 'ECONNRESET', 'ECONNREFUSED',
        'EACCES', 'EAI_AGAIN', 'UND_ERR_CONNECT_TIMEOUT'].includes(code) ? code : undefined;
      console.warn(`[generation] ${stage} | status=${status} | reason=${reason ?? network ?? 'unknown'}`);
    }
    return response.status(502).json({ error: 'The outline could not be generated. Try again.' });
  }

  const parsedOutline = parseLesson(selection, generatedData);
  if (!parsedOutline.success) {
    if (config.NODE_ENV === 'development') {
      const issues = parsedOutline.error.issues.slice(0, 5).map(
        ({ path, code }) => `${path.join('.') || 'outline'} (${code})`,
      );
      console.warn('[generation] Validation failed:', issues.join(', '));
    }
    return response.status(502).json({ error: 'The generated outline did not pass validation.' });
  }

  const outlineData = {
    ...parsedOutline.data,
    owner: request.session.userId,
  };
  const sectionMinutes = outlineData.sections.reduce((total, section) => total + section.minutes, 0);
  if (sectionMinutes !== outlineData.duration) {
    return response.status(502).json({ error: 'The generated lesson timing did not pass validation.' });
  }

  try {
    const outline = await Outline.create(outlineData);
    return response.status(201).json({ outline: publicOutline(outline) });
  } catch {
    return response.status(503).json({ error: 'The outline could not be saved. Try again.' });
  }
});

export default router;
