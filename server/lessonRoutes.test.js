import assert from 'node:assert/strict';
import { once } from 'node:events';
import { after, before, mock, test } from 'node:test';
import MongoStore from 'connect-mongo';
import express from 'express';
import { User } from './models/User.js';

const profile = { name: 'Ada', school: '', subject: 'Biology', grade: '9', duration: '45' };
const selection = {
  grade: '9', subject: 'Biology', topic: 'Biodiversity',
  subtopics: ['Conservation'], duration: '45', instructions: '',
};

let server;
before(async () => {
  // Keep these router tests independent of local credentials, MongoDB and Gemini.
  Object.assign(process.env, {
    NODE_ENV: 'test', MONGODB_URI: 'mongodb://127.0.0.1/test',
    SESSION_SECRET: 'x'.repeat(32), GEMINI_API_KEY: '',
  });
  mock.method(MongoStore, 'create', () => undefined);
  const { default: workspace } = await import('./routes/workspace.js');
  const { default: generation } = await import('./routes/generation.js');
  const app = express();
  app.use(express.json());
  app.use((request, response, next) => {
    request.session = { userId: 'teacher' };
    next();
  });
  app.use('/api', workspace, generation);
  server = app.listen(0, '127.0.0.1');
  await once(server, 'listening');
});

after(() => {
  server?.close();
  mock.restoreAll();
});

async function request(method, path, body, status, expected) {
  const response = await fetch(`http://127.0.0.1:${server.address().port}/api/${path}`, {
    method, headers: { 'Content-Type': 'application/json' }, body: JSON.stringify(body),
  });
  assert.equal(response.status, status);
  assert.deepEqual(await response.json(), expected);
}

test('profile updates trim fields and return the public profile with email', async (t) => {
  const email = 'ada@example.com';
  const update = t.mock.method(User, 'findByIdAndUpdate', async () => ({ email, profile }));
  await request('PUT', 'profile', { ...profile, name: ' Ada ' }, 200, {
    profile: { ...profile, email },
  });
  assert.deepEqual(update.mock.calls[0].arguments[1], { $set: { profile } });
});

test('invalid preferences and extra fields retain their exact rejection', async () => {
  const invalidFields = [
    { grade: '8' }, { duration: 45 }, { name: ' ' }, { email: 'extra' },
    { name: 'a'.repeat(81) }, { school: 'b'.repeat(121) },
  ];
  for (const invalid of invalidFields) {
    await request('PUT', 'profile', { ...profile, ...invalid }, 400, {
      error: 'Check the profile fields.',
    });
  }
});

test('generation checks selection and curriculum before provider availability', async () => {
  const invalidFields = [
    { subtopics: [] }, { topic: 'Unknown' }, { duration: '35' }, { instructions: 'x'.repeat(1001) },
  ];
  for (const invalid of invalidFields) {
    await request('POST', 'generate', { ...selection, ...invalid }, 400, {
      error: 'Choose a valid class, subject, topic, and subtopic.',
    });
  }
  await request('POST', 'generate', { ...selection, instructions: 'x'.repeat(1000) }, 503, {
    error: 'Lesson generation is not configured.',
  });
});
