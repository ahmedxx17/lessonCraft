import { randomBytes } from 'node:crypto';
import MongoStore from 'connect-mongo';
import session from 'express-session';
import { config } from './config.js';

const sessionLifetime = 8 * 60 * 60 * 1000;
const cookieName = config.isProduction ? '__Host-lessoncraft.sid' : 'lessoncraft.sid';

export const sessionCookieName = cookieName;

export const sessionMiddleware = session({
  name: cookieName,
  secret: config.SESSION_SECRET,
  store: MongoStore.create({
    mongoUrl: config.MONGODB_URI,
    collectionName: 'sessions',
    ttl: sessionLifetime / 1000,
    crypto: { secret: config.SESSION_SECRET },
  }),
  resave: false,
  saveUninitialized: false,
  rolling: true,
  cookie: {
    httpOnly: true,
    secure: config.isProduction,
    sameSite: 'strict',
    path: '/',
    maxAge: sessionLifetime,
  },
});

export function saveSession(request) {
  return new Promise((resolve, reject) => {
    request.session.save((error) => (error ? reject(error) : resolve()));
  });
}

export function rotateSession(request, userId) {
  return new Promise((resolve, reject) => {
    request.session.regenerate((error) => {
      if (error) {
        reject(error);
        return;
      }
      request.session.userId = String(userId);
      request.session.csrfToken = randomBytes(32).toString('hex');
      saveSession(request).then(() => resolve(request.session.csrfToken), reject);
    });
  });
}