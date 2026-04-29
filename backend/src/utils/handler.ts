import { Request, Response, RequestHandler } from 'express';
import { AuthRequest } from '../types/index';

/** Wrap a public (unauthenticated) async controller as a typed RequestHandler. */
export const h = (
  fn: (req: Request, res: Response) => Promise<void>,
): RequestHandler => fn as unknown as RequestHandler;

/** Wrap an authenticated async controller (req.user present) as a typed RequestHandler. */
export const ah = (
  fn: (req: AuthRequest, res: Response) => Promise<void>,
): RequestHandler => fn as unknown as RequestHandler;
