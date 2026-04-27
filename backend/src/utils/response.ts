import { Response } from 'express';

export const successResponse = (
  res: Response,
  data: unknown,
  status = 200,
  meta?: Record<string, unknown>
) => res.status(status).json({ success: true, data, ...(meta && { meta }) });

export const errorResponse = (
  res: Response,
  err: unknown,
  status = 500
) => {
  const message = err instanceof Error ? err.message : 'Server error';
  return res.status(status).json({ success: false, error: message });
};
