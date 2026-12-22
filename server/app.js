import express from 'express';
import rateLimit from 'express-rate-limit';
import helmet from 'helmet';
import mongoose from 'mongoose';
import { config } from './config.js';
import { sessionMiddleware } from './session.js';
import { protectMutations } from './middleware/security.js';
import authRouter from './routes/auth.js';
import generationRouter from './routes/generation.js';
import workspaceRouter from './routes/workspace.js';

const app = express();
const apiLimiter = rateLimit({
  windowMs: 60_000,
  limit: 120,
  standardHeaders: true,
  legacyHeaders: false,
  message: { error: 'Too many requests, please try again later.' },
});

app.disable('x-powered-by');
app.set('trust proxy', config.trustProxy ? 1 : false);
app.use(helmet());
app.use('/api', apiLimiter, express.json({ limit: '16kb', strict: true }));
app.use('/api', sessionMiddleware, protectMutations);

app.get('/api/health', (_request, response) => {
  const ready = mongoose.connection.readyState === 1;
  return response.status(ready ? 200 : 503).json({ ok: ready });
});
app.use('/api/auth', authRouter);
app.use('/api', workspaceRouter);
app.use('/api', generationRouter);
app.use('/api', (_request, response) => response.status(404).json({ error: 'Not found.' }));

app.use((error, _request, response, _next) => {
  if (response.headersSent) return;
  if (error?.type === 'entity.too.large') {
    return response.status(413).json({ error: 'Request is too large.' });
  }
  if (error?.type === 'entity.parse.failed') {
    return response.status(400).json({ error: 'Request body must be valid JSON.' });
  }
  return response.status(500).json({ error: 'An unexpected server error occurred.' });
});

export default app;