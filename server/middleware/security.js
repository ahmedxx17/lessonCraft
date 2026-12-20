import { randomBytes, timingSafeEqual } from 'node:crypto';
import { config } from '../config.js';
import { saveSession } from '../session.js';

function safeCompare(expected, received) {
  if (typeof expected !== 'string' || typeof received !== 'string') return false;
  const expectedBuffer = Buffer.from(expected);
  const receivedBuffer = Buffer.from(received);
  return (
    expectedBuffer.length === receivedBuffer.length &&
    timingSafeEqual(expectedBuffer, receivedBuffer)
  );
}

export async function issueCsrfToken(request, response) {
  request.session.csrfToken ??= randomBytes(32).toString('hex');
  await saveSession(request);
  return response.json({ csrfToken: request.session.csrfToken });
}

export function protectMutations(request, response, next) {
  if (['GET', 'HEAD', 'OPTIONS'].includes(request.method)) return next();
  if (request.get('origin') !== config.APP_ORIGIN) {
    return response.status(403).json({ error: 'Request origin is not allowed.' });
  }
  if (!safeCompare(request.session.csrfToken, request.get('x-csrf-token'))) {
    return response.status(403).json({ error: 'Request verification failed. Refresh and retry.' });
  }
  return next();
}

export function requireAuth(request, response, next) {
  if (!request.session.userId) {
    return response.status(401).json({ error: 'Sign in to continue.' });
  }
  return next();
}

export function destroySession(request) {
  return new Promise((resolve, reject) => {
    request.session.destroy((error) => (error ? reject(error) : resolve()));
  });
}