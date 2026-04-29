import { Router } from 'express';
import { z } from 'zod';
import { getMessages, createMessage } from '../controllers/message.controller.js';
import { authenticate } from '../middleware/auth.middleware.js';
import { validate } from '../middleware/validate.middleware.js';
import { ah } from '../utils/handler.js';

const router = Router();

const createSchema = z.object({
  receiverId:          z.string().uuid(),
  content:             z.string().min(1).max(300),
  isAnonymous:         z.boolean().default(false),
  timeCapsuleUnlockAt: z.string().datetime().optional(),
});

router.get('/:userId', authenticate as never, ah(getMessages));
router.post('/',       authenticate as never, validate(createSchema), ah(createMessage));

export default router;
