import { Router } from 'express';
import { z } from 'zod';
import { toggleReaction } from '../controllers/reaction.controller';
import { authenticate } from '../middleware/auth.middleware';
import { validate } from '../middleware/validate.middleware';

const router = Router();

const emojiSchema = z.object({
  emoji: z.enum(['❤️', '🌟', '🎉']),
});

router.post('/:messageId', authenticate as never, validate(emojiSchema), toggleReaction as never);

export default router;
