import { Request, Response, NextFunction } from 'express';
import { ZodSchema } from 'zod';
import { errorResponse } from '../utils/response.js';

export const validate = (schema: ZodSchema) =>
  (req: Request, res: Response, next: NextFunction) => {
    const result = schema.safeParse(req.body);
    if (!result.success) {
      errorResponse(res, new Error(result.error.issues.map(i => i.message).join(', ')), 400);
      return;
    }
    req.body = result.data;
    next();
  };
