import { Response, NextFunction } from 'express';
import { RowDataPacket } from 'mysql2';
import { pool } from '../config/db.js';
import { AuthRequest } from '../types/index.js';
import { errorResponse } from '../utils/response.js';

export const sameSection = async (req: AuthRequest, res: Response, next: NextFunction) => {
  const targetUserId = (req.params['userId'] || req.body.receiverId) as string | undefined;
  if (!targetUserId) { next(); return; }

  try {
    const [rows] = await pool.execute<RowDataPacket[]>(
      `SELECT section_id FROM users WHERE id = ?`,
      [targetUserId]
    );

    if (!rows[0] || rows[0]['section_id'] !== req.user.sectionId) {
      errorResponse(res, new Error('Access denied: different section'), 403);
      return;
    }
    next();
  } catch (err) {
    errorResponse(res, err);
  }
};
