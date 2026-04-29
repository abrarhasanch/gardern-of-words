import { Router } from 'express';
import { z } from 'zod';
import { listSections, createSection, deleteSection, updateTheme } from '../controllers/section.controller.js';
import { authenticate, requireAdmin } from '../middleware/auth.middleware.js';
import { validate } from '../middleware/validate.middleware.js';
import { h, ah } from '../utils/handler.js';

const router = Router();

const createSchema = z.object({
  name:  z.string().min(2).max(100),
  code:  z.string().min(3).max(20).regex(/^[A-Z0-9]+$/i),
  theme: z.enum(['SPRING', 'FANTASY', 'NIGHT', 'AUTUMN']).optional(),
});

const themeSchema = z.object({
  theme: z.enum(['SPRING', 'FANTASY', 'NIGHT', 'AUTUMN']),
});

router.get('/',            authenticate as never, requireAdmin as never, h(listSections));
router.post('/',           authenticate as never, requireAdmin as never, validate(createSchema), h(createSection));
router.delete('/:id',      authenticate as never, requireAdmin as never, h(deleteSection));
router.patch('/:id/theme', authenticate as never, requireAdmin as never, validate(themeSchema), ah(updateTheme));

export default router;
