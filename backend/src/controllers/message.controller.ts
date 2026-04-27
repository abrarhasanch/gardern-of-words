import { Response } from 'express';
import { v4 as uuidv4 } from 'uuid';
import { RowDataPacket } from 'mysql2';
import { pool } from '../config/db.js';
import { AuthRequest } from '../types/index.js';
import { successResponse, errorResponse } from '../utils/response.js';

export const getMessages = async (req: AuthRequest, res: Response) => {
  const { userId } = req.params;
  const viewerId = req.user.userId;
  const isOwner = viewerId === userId;

  try {
    const [targetSection] = await pool.execute<RowDataPacket[]>(
      `SELECT section_id FROM users WHERE id = ?`,
      [userId]
    );
    if (!targetSection[0]) { errorResponse(res, new Error('User not found'), 404); return; }
    if (targetSection[0]['section_id'] !== req.user.sectionId && req.user.role !== 'ADMIN') {
      errorResponse(res, new Error('Access denied: different section'), 403); return;
    }

    const [rows] = await pool.execute<RowDataPacket[]>(
      `SELECT
         m.id, m.content, m.is_anonymous, m.is_featured,
         m.time_capsule_unlock_at, m.created_at,
         CASE WHEN m.is_anonymous = 1 THEN NULL ELSE m.sender_id END AS sender_id,
         CASE WHEN m.is_anonymous = 1 THEN NULL ELSE u.name END AS sender_name
       FROM messages m
       LEFT JOIN users u ON u.id = m.sender_id
       JOIN users recv ON recv.id = m.receiver_id
       WHERE m.receiver_id = ?
         AND recv.section_id = ?
         AND (
           m.time_capsule_unlock_at IS NULL
           OR m.time_capsule_unlock_at <= NOW()
           OR ? = 1
         )
       ORDER BY m.created_at DESC`,
      [userId, req.user.sectionId, isOwner ? 1 : 0]
    );

    if (rows.length === 0) { successResponse(res, []); return; }

    const msgIds = rows.map(r => r['id'] as string);
    const placeholders = msgIds.map(() => '?').join(',');

    const [reactionRows] = await pool.execute<RowDataPacket[]>(
      `SELECT message_id, emoji, COUNT(*) AS cnt FROM reactions WHERE message_id IN (${placeholders}) GROUP BY message_id, emoji`,
      msgIds
    );

    const [myReactionRows] = await pool.execute<RowDataPacket[]>(
      `SELECT message_id, emoji FROM reactions WHERE message_id IN (${placeholders}) AND user_id = ?`,
      [...msgIds, viewerId]
    );

    const reactionMap: Record<string, { emoji: string; count: number }[]> = {};
    for (const r of reactionRows as RowDataPacket[]) {
      const mid = r['message_id'] as string;
      if (!reactionMap[mid]) reactionMap[mid] = [];
      reactionMap[mid].push({ emoji: r['emoji'] as string, count: Number(r['cnt']) });
    }

    const myReactionMap: Record<string, string> = {};
    for (const r of myReactionRows as RowDataPacket[]) {
      myReactionMap[r['message_id'] as string] = r['emoji'] as string;
    }

    const result = rows.map(m => ({
      ...m,
      reactions:   reactionMap[m['id'] as string] || [],
      my_reaction: myReactionMap[m['id'] as string] || null,
    }));

    successResponse(res, result);
  } catch (err) {
    errorResponse(res, err);
  }
};

export const createMessage = async (req: AuthRequest, res: Response) => {
  const { receiverId, content, isAnonymous, timeCapsuleUnlockAt } = req.body as {
    receiverId: string;
    content: string;
    isAnonymous: boolean;
    timeCapsuleUnlockAt?: string;
  };

  try {
    const [targetSection] = await pool.execute<RowDataPacket[]>(
      `SELECT section_id FROM users WHERE id = ?`,
      [receiverId]
    );
    if (!targetSection[0]) { errorResponse(res, new Error('Receiver not found'), 404); return; }
    if (targetSection[0]['section_id'] !== req.user.sectionId) {
      errorResponse(res, new Error('Access denied: different section'), 403); return;
    }

    const id = uuidv4();
    await pool.execute(
      `INSERT INTO messages (id, sender_id, receiver_id, content, is_anonymous, time_capsule_unlock_at)
       VALUES (?, ?, ?, ?, ?, ?)`,
      [id, req.user.userId, receiverId, content, isAnonymous ? 1 : 0, timeCapsuleUnlockAt || null]
    );

    const [rows] = await pool.execute<RowDataPacket[]>(
      `SELECT m.*, u.name AS sender_name
       FROM messages m LEFT JOIN users u ON u.id = m.sender_id
       WHERE m.id = ?`,
      [id]
    );

    successResponse(res, rows[0], 201);
  } catch (err) {
    errorResponse(res, err);
  }
};
