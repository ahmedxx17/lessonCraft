import mongoose from 'mongoose';
import app from '../server/app.js';
import { config } from '../server/config.js';

mongoose.set('strictQuery', true);

let connecting;

export default async function handler(request, response) {
  if (mongoose.connection.readyState !== 1) {
    try {
      connecting ??= mongoose.connect(config.MONGODB_URI, { serverSelectionTimeoutMS: 8_000 });
      await connecting;
    } catch {
      console.error('Server could not connect to MongoDB. Check the connection settings.');
      return response.status(503).json({ error: 'Database unavailable. Try again later.' });
    } finally {
      connecting = undefined;
    }
  }

  return app(request, response);
}
