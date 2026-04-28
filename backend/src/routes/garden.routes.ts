import { Router } from 'express';
import { getGarden } from '../controllers/garden.controller.js';
import { authenticate } from '../middleware/auth.middleware.js';
import { ah } from '../utils/handler.js';

const router = Router();

router.get('/:sectionId', authenticate as never, ah(getGarden));

export default router;
