import { Router } from 'express';
import { z } from 'zod';
import { register, login, me } from '../controllers/auth.controller.js';
import { authenticate } from '../middleware/auth.middleware.js';
import { validate } from '../middleware/validate.middleware.js';
import { h, ah } from '../utils/handler.js';

const router = Router();

const registerSchema = z.object({
  name:        z.string().min(2).max(100),
  email:       z.string().email(),
  password:    z.string().min(8).max(72),
  sectionCode: z.string().min(3).max(20),
});

const loginSchema = z.object({
  email:    z.string().email(),
  password: z.string().min(1),
});

router.post('/register', validate(registerSchema), h(register));
router.post('/login',    validate(loginSchema),    h(login));
router.get('/me',        authenticate as never,    ah(me));

export default router;
