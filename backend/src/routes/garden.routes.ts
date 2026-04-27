import { Router } from 'express';
import { getGarden } from '../controllers/garden.controller.js';
import { authenticate } from '../middleware/auth.middleware.js';

const router = Router();

router.get('/:sectionId', authenticate as never, getGarden as never);

export default router;
