import { randomBytes } from 'node:crypto';
import bcrypt from 'bcryptjs';
import express from 'express';
import rateLimit from 'express-rate-limit';
import { User } from '../models/User.js';
import { publicUser } from '../publicData.js';
import { destroySession, issueCsrfToken, requireAuth } from '../middleware/security.js';
import { rotateSession, sessionCookieName } from '../session.js';
import { loginSchema, parseBody, registerSchema } from '../validation.js';
import { config } from '../config.js';

const router = express.Router();
const passwordCost = 12;
const dummyPasswordHash = bcrypt.hashSync(randomBytes(32).toString('hex'), passwordCost);
const authLimiter = rateLimit({
  windowMs: 15 * 60_000,
  limit: 10,
  standardHeaders: true,
  legacyHeaders: false,
  message: { error: 'Too many authentication attempts. Try again later.' },
});

router.get('/csrf', issueCsrfToken);

router.post('/register', authLimiter, async (request, response) => {
  const data = parseBody(registerSchema, request.body);
  if (!data) return response.status(400).json({ error: 'Unable to create an account with those details.' });

  try {
    const user = await User.create({
      email: data.email,
      passwordHash: await bcrypt.hash(data.password, passwordCost),
    });
    const csrfToken = await rotateSession(request, user._id);
    return response.status(201).json({ user: publicUser(user), csrfToken });
  } catch (error) {
    if (error?.code === 11000) {
      return response.status(400).json({ error: 'Unable to create an account with those details.' });
    }
    return response.status(503).json({ error: 'Account creation is temporarily unavailable.' });
  }
});

router.post('/login', authLimiter, async (request, response) => {
  const data = parseBody(loginSchema, request.body);
  if (!data) return response.status(400).json({ error: 'Check the email and password.' });

  const user = await User.findOne({ email: data.email }).select('+passwordHash');
  const passwordHash = user?.passwordHash || dummyPasswordHash;
  const passwordMatches = await bcrypt.compare(data.password, passwordHash);
  if (!user || !passwordMatches) {
    return response.status(401).json({ error: 'Email or password is incorrect.' });
  }

  const csrfToken = await rotateSession(request, user._id);
  return response.json({ user: publicUser(user), csrfToken });
});

router.post('/logout', requireAuth, async (request, response) => {
  await destroySession(request);
  response.clearCookie(sessionCookieName, {
    httpOnly: true,
    secure: config.isProduction,
    sameSite: 'strict',
    path: '/',
  });
  return response.status(204).end();
});

export default router;