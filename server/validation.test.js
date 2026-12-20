import assert from 'node:assert/strict';
import test from 'node:test';
import {
  generatedOutlineSchema,
  generationInputSchema,
  loginSchema,
  parseBody,
  profileSchema,
  registerSchema,
} from './validation.js';

test('registration requires a valid email and a long password', () => {
  assert.equal(parseBody(registerSchema, { email: 'TEACHER@example.com', password: 'a-secure-passphrase' }).email,
    'teacher@example.com');
  assert.equal(parseBody(registerSchema, { email: 'teacher@example.com', password: 'short' }), null);
});

test('authentication rejects unexpected fields', () => {
  assert.equal(parseBody(loginSchema, {
    email: 'teacher@example.com',
    password: 'secret',
    role: 'admin',
  }), null);
  assert.equal(parseBody(loginSchema, {
    email: 'teacher@example.com',
    password: 'é'.repeat(37),
  }), null);
});

test('profile updates accept only supported preferences', () => {
  const profile = {
    name: 'Teacher',
    school: '',
    subject: 'Biology',
    grade: '9',
    duration: '45',
  };
  assert.deepEqual(parseBody(profileSchema, profile), profile);
  assert.equal(parseBody(profileSchema, { ...profile, email: 'other@example.com' }), null);
});

test('generation input rejects invalid topics and extra properties', () => {
  const selection = {
    grade: '9',
    subject: 'Biology',
    topic: 'Cell structure',
    subtopics: ['Organelles'],
    duration: '45',
    instructions: '',
  };
  assert.deepEqual(parseBody(generationInputSchema, selection), selection);
  assert.equal(parseBody(generationInputSchema, { ...selection, owner: 'someone-else' }), null);
});

test('generated outline validation checks nested lesson sections', () => {
  const outline = {
    title: 'Cell structure',
    grade: '9',
    subject: 'Biology',
    subtopics: ['Organelles'],
    duration: 45,
    instructions: '',
    objectives: ['Identify key organelles.'],
    materials: ['Diagram'],
    sections: [
      { title: 'Start', minutes: 5, content: 'Introduce the topic.' },
      { title: 'Explore', minutes: 30, content: 'Discuss the lesson content.' },
      { title: 'Review', minutes: 10, content: 'Check for understanding.' },
    ],
    assessment: ['Name one organelle.'],
    homework: 'Draw a labeled cell.',
  };
  assert.equal(generatedOutlineSchema.safeParse(outline).success, true);
  assert.equal(
    generatedOutlineSchema.safeParse({
      ...outline,
      sections: [{ title: 'Invalid', minutes: 1, content: '' }],
    }).success,
    false,
  );
});