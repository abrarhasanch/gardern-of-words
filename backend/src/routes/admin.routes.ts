import { Router } from 'express';
import {
  getStats, listUsers, deleteUser,
  listMessages, featureMessage, deleteMessage, exportSection,
} from '../controllers/admin.controller.js';
import { authenticate, requireAdmin } from '../middleware/auth.middleware.js';

const router = Router();

router.use(authenticate as never, requireAdmin as never);

router.get('/stats',                 getStats as never);
router.get('/users',                 listUsers as never);
router.delete('/users/:id',          deleteUser as never);
router.get('/messages',              listMessages as never);
router.patch('/messages/:id/feature', featureMessage as never);
router.delete('/messages/:id',       deleteMessage as never);
router.get('/sections/:id/export',   exportSection as never);

export default router;
