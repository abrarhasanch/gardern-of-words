import { Router, RequestHandler } from 'express';
import {
  getStats, listUsers, deleteUser,
  listMessages, featureMessage, deleteMessage, exportSection,
} from '../controllers/admin.controller.js';
import { authenticate, requireAdmin } from '../middleware/auth.middleware.js';
import { h } from '../utils/handler.js';

const router = Router();

router.use(authenticate as RequestHandler, requireAdmin as RequestHandler);

router.get('/stats',                  h(getStats));
router.get('/users',                  h(listUsers));
router.delete('/users/:id',           h(deleteUser));
router.get('/messages',               h(listMessages));
router.patch('/messages/:id/feature', h(featureMessage));
router.delete('/messages/:id',        h(deleteMessage));
router.get('/sections/:id/export',    h(exportSection));

export default router;
