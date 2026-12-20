import express from 'express';
import rateLimit from 'express-rate-limit';
import { GoogleGenAI } from '@google/genai';
import { curriculum } from '../../src/data/curriculum.js';
import { config } from '../config.js';
import { requireAuth } from '../middleware/security.js';
import { Outline } from '../models/Outline.js';
import { publicOutline } from '../publicData.js';
import { generatedOutlineSchema, generationInputSchema, parseBody } from '../validation.js';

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
    'Return fields: title, grade, subject, subtopics, duration, instructions, objectives, materials, sections, assessment, homework.',
    'Each section needs title, minutes, and content. Section minutes must add up to the requested duration.',
  ].join('\n');
}

router.post('/generate', requireAuth, generationLimiter, async (request, response) => {
  const selection = parseBody(generationInputSchema, request.body);
  if (!selection || !selectionIsValid(selection)) {
    return response.status(400).json({ error: 'Choose a valid class, subject, topic, and subtopic.' });
  }
  if (!gemini) return response.status(503).json({ error: 'Lesson generation is not configured.' });

  let generatedData;
  try {
    const result = await gemini.models.generateContent({
      model: config.GEMINI_MODEL,
      contents: makePrompt(selection),
      config: { responseMimeType: 'application/json' },
    });
    generatedData = JSON.parse(result.text ?? '');
  } catch {
    return response.status(502).json({ error: 'The outline could not be generated. Try again.' });
  }

  const parsedOutline = generatedOutlineSchema.safeParse(generatedData);
  if (!parsedOutline.success) {
    return response.status(502).json({ error: 'The generated outline did not pass validation.' });
  }

  const outlineData = {
    ...parsedOutline.data,
    title: selection.topic,
    grade: selection.grade,
    subject: selection.subject,
    subtopics: selection.subtopics,
    duration: Number(selection.duration),
    instructions: selection.instructions,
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