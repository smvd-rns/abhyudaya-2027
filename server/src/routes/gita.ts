import { Router } from 'express';
import { z } from 'zod';
import { requireAuth } from '../middleware/auth.js';
import {
  getGitaProgress,
  isValidGitaTopicId,
  mergeGuestGitaProgress,
  updateGitaProgress,
} from '../services/gitaService.js';

export const gitaRouter = Router();

const topicIdSchema = z
  .string()
  .trim()
  .max(64)
  .refine((id) => isValidGitaTopicId(id), 'Invalid Bhagavad Gita topic ID.');

const updateProgressSchema = z
  .object({
    topicId: topicIdSchema.optional(),
    completed: z.boolean().optional(),
    bookmarkTopicId: topicIdSchema.optional(),
    bookmarked: z.boolean().optional(),
    lastChapter: z.number().int().min(1).max(18).nullable().optional(),
    lastTopicId: topicIdSchema.nullable().optional(),
  })
  .refine(
    (d) =>
      d.topicId !== undefined ||
      d.bookmarkTopicId !== undefined ||
      d.lastChapter !== undefined ||
      d.lastTopicId !== undefined,
    { message: 'At least one progress field must be provided.' }
  );

const syncGuestSchema = z.object({
  completedTopics: z.array(z.string().max(64)).max(300).optional().default([]),
  bookmarkedTopics: z.array(z.string().max(64)).max(300).optional().default([]),
  lastChapter: z.number().int().min(1).max(18).nullable().optional().default(null),
  lastTopicId: z.string().max(64).nullable().optional().default(null),
});

gitaRouter.get('/progress', requireAuth, async (req, res, next) => {
  try {
    const progress = await getGitaProgress(req.user!.id);
    res.json({ progress });
  } catch (err) {
    next(err);
  }
});

gitaRouter.put('/progress', requireAuth, async (req, res, next) => {
  try {
    const payload = updateProgressSchema.parse(req.body);
    const progress = await updateGitaProgress(req.user!.id, payload);
    res.json({ progress });
  } catch (err) {
    next(err);
  }
});

gitaRouter.post('/progress/sync', requireAuth, async (req, res, next) => {
  try {
    const payload = syncGuestSchema.parse(req.body);
    const progress = await mergeGuestGitaProgress(req.user!.id, payload);
    res.json({ progress });
  } catch (err) {
    next(err);
  }
});
