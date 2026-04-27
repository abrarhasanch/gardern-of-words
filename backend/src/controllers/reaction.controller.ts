import { Response } from 'express';
import { v4 as uuidv4 } from 'uuid';
import { RowDataPacket } from 'mysql2';
import { pool } from '../config/db.js';
import { AuthRequest } from '../types/index.js';
import { successResponse, errorResponse } from '../utils/response.js';

export const toggleReaction = async (req: AuthRequest, res: Response) => {
  const { messageId } = req.params;
  const { emoji } = req.body as { emoji: string };
  const userId = req.user.userId;

  try {
    const [msgRows] = await pool.execute<RowDataPacket[]>(
      `SELECT m.id FROM messages m
       JOIN users u ON u.id = m.receiver_id
       WHERE m.id = ? AND u.section_id = ?`,
      [messageId, req.user.sectionId]
    );
    if (!msgRows[0]) { errorResponse(res, new Error('Message not found or access denied'), 404); return; }

    const [existing] = await pool.execute<RowDataPacket[]>(
      `SELECT id FROM reactions WHERE message_id = ? AND user_id = ? AND emoji = ?`,
      [messageId, userId, emoji]
    );

    if ((existing as RowDataPacket[]).length > 0) {
      await pool.execute(
        `DELETE FROM reactions WHERE message_id = ? AND user_id = ? AND emoji = ?`,
        [messageId, userId, emoji]
      );
      successResponse(res, { toggled: 'removed', emoji });
    } else {
      const id = uuidv4();
      await pool.execute(
        `INSERT INTO reactions (id, message_id, user_id, emoji) VALUES (?, ?, ?, ?)`,
        [id, messageId, userId, emoji]
      );
      successResponse(res, { toggled: 'added', emoji }, 201);
    }
  } catch (err) {
    errorResponse(res, err);
  }
};
