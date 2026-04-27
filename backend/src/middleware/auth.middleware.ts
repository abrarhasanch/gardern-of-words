import { Response, NextFunction } from 'express';
import jwt from 'jsonwebtoken';
import { AuthRequest, AuthPayload } from '../types/index.js';
import { errorResponse } from '../utils/response.js';

export const authenticate = (req: AuthRequest, res: Response, next: NextFunction) => {
  const header = req.headers.authorization;
  if (!header?.startsWith('Bearer ')) {
    errorResponse(res, new Error('No token provided'), 401);
    return;
  }

  const token = header.slice(7);
  try {
    const payload = jwt.verify(token, process.env.JWT_SECRET as string) as AuthPayload;
    req.user = payload;
    next();
  } catch {
    errorResponse(res, new Error('Invalid or expired token'), 401);
  }
};

export const requireAdmin = (req: AuthRequest, res: Response, next: NextFunction) => {
  if (req.user.role !== 'ADMIN') {
    errorResponse(res, new Error('Admin access required'), 403);
    return;
  }
  next();
};
