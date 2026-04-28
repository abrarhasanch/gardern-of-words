import { Router } from 'express';
import { z } from 'zod';
import { toggleReaction } from '../controllers/reaction.controller.js';
import { authenticate } from '../middleware/auth.middleware.js';
import { validate } from '../middleware/validate.middleware.js';
import { ah } from '../utils/handler.js';

const router = Router();

const emojiSchema = z.object({
  emoji: z.enum(['❤️', '🌟', '🎉']),
});

router.post('/:messageId', authenticate as never, validate(emojiSchema), ah(toggleReaction));

export default router;
