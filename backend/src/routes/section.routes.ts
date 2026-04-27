import { Router } from 'express';
import { z } from 'zod';
import { listSections, createSection, deleteSection, updateTheme } from '../controllers/section.controller.js';
import { authenticate, requireAdmin } from '../middleware/auth.middleware.js';
import { validate } from '../middleware/validate.middleware.js';

const router = Router();

const createSchema = z.object({
  name:  z.string().min(2).max(100),
  code:  z.string().min(3).max(20).regex(/^[A-Z0-9]+$/i),
  theme: z.enum(['SPRING','FANTASY','NIGHT','AUTUMN']).optional(),
});

const themeSchema = z.object({
  theme: z.enum(['SPRING','FANTASY','NIGHT','AUTUMN']),
});

router.get('/',        authenticate as never, requireAdmin as never, listSections as never);
router.post('/',       authenticate as never, requireAdmin as never, validate(createSchema), createSection as never);
router.delete('/:id',  authenticate as never, requireAdmin as never, deleteSection as never);
router.patch('/:id/theme', authenticate as never, requireAdmin as never, validate(themeSchema), updateTheme as never);

export default router;
