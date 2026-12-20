import express from 'express';
import mongoose from 'mongoose';
import { Outline } from '../models/Outline.js';
import { User } from '../models/User.js';
import { publicOutline, publicUser } from '../publicData.js';
import { requireAuth } from '../middleware/security.js';
import { parseBody, profileSchema } from '../validation.js';

const router = express.Router();

router.get('/workspace', requireAuth, async (request, response) => {
  const user = await User.findById(request.session.userId);
  if (!user) return response.status(401).json({ error: 'Sign in to continue.' });

  const outlines = await Outline.find({ owner: user._id }).sort({ createdAt: -1 }).lean();
  return response.json({ user: publicUser(user), outlines: outlines.map(publicOutline) });
});

router.put('/profile', requireAuth, async (request, response) => {
  const data = parseBody(profileSchema, request.body);
  if (!data) return response.status(400).json({ error: 'Check the profile fields.' });

  const user = await User.findByIdAndUpdate(
    request.session.userId,
    { $set: { profile: data } },
    { new: true, runValidators: true },
  );
  if (!user) return response.status(401).json({ error: 'Sign in to continue.' });
  return response.json({ profile: publicUser(user).profile });
});

router.delete('/outlines/:outlineId', requireAuth, async (request, response) => {
  if (!mongoose.isValidObjectId(request.params.outlineId)) {
    return response.status(404).json({ error: 'Outline not found.' });
  }

  const result = await Outline.deleteOne({
    _id: request.params.outlineId,
    owner: request.session.userId,
  });
  if (result.deletedCount === 0) {
    return response.status(404).json({ error: 'Outline not found.' });
  }
  return response.status(204).end();
});

export default router;