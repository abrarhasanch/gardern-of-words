import { Response } from 'express';
import { RowDataPacket } from 'mysql2';
import { pool } from '../config/db.js';
import { AuthRequest, Badge, FlowerData } from '../types/index.js';
import { successResponse, errorResponse } from '../utils/response.js';

export const getGarden = async (req: AuthRequest, res: Response) => {
  const { sectionId } = req.params;

  if (req.user.sectionId !== sectionId && req.user.role !== 'ADMIN') {
    errorResponse(res, new Error('Access denied: different section'), 403);
    return;
  }

  try {
    const [users] = await pool.execute<RowDataPacket[]>(
      `SELECT u.id, u.name, u.flower_color, u.created_at,
              COUNT(m.id) AS message_count,
              MAX(CASE WHEN u.created_at >= NOW() - INTERVAL 7 DAY THEN 1 ELSE 0 END) AS is_new_bloom
       FROM users u
       LEFT JOIN messages m ON m.receiver_id = u.id
          AND (m.time_capsule_unlock_at IS NULL OR m.time_capsule_unlock_at <= NOW())
       WHERE u.section_id = ?
       GROUP BY u.id, u.name, u.flower_color, u.created_at`,
      [sectionId]
    );

    const [featured] = await pool.execute<RowDataPacket[]>(
      `SELECT DISTINCT m.receiver_id
       FROM messages m
       JOIN users u ON u.id = m.receiver_id
       WHERE u.section_id = ? AND m.is_featured = 1`,
      [sectionId]
    );
    const featuredSet = new Set((featured as RowDataPacket[]).map(r => r['receiver_id']));

    const [topReactions] = await pool.execute<RowDataPacket[]>(
      `SELECT m.receiver_id, SUM(r.cnt) AS total_reactions
       FROM (
         SELECT message_id, COUNT(*) AS cnt FROM reactions GROUP BY message_id
       ) r
       JOIN messages m ON m.id = r.message_id
       JOIN users u ON u.id = m.receiver_id
       WHERE u.section_id = ?
       GROUP BY m.receiver_id
       ORDER BY total_reactions DESC
       LIMIT 1`,
      [sectionId]
    );
    const mostLovedId = (topReactions as RowDataPacket[])[0]?.['receiver_id'] as string | undefined;

    const [storytellers] = await pool.execute<RowDataPacket[]>(
      `SELECT sender_id
       FROM messages
       JOIN users u ON u.id = messages.sender_id
       WHERE u.section_id = ?
       GROUP BY sender_id
       HAVING COUNT(*) >= 10`,
      [sectionId]
    );
    const storytellerSet = new Set((storytellers as RowDataPacket[]).map(r => r['sender_id']));

    const flowers: FlowerData[] = (users as RowDataPacket[]).map(u => {
      const badges: Badge[] = [];
      if (u['id'] === mostLovedId) badges.push('MOST_LOVED');
      if (featuredSet.has(u['id'])) badges.push('FEATURED');
      if (u['is_new_bloom']) badges.push('NEW_BLOOM');
      if (storytellerSet.has(u['id'])) badges.push('STORYTELLER');

      return {
        userId:       u['id'] as string,
        name:         u['name'] as string,
        flowerColor:  u['flower_color'] as string,
        messageCount: Number(u['message_count']),
        joinedAt:     u['created_at'] as string,
        badges,
      };
    });

    const [secRows] = await pool.execute<RowDataPacket[]>(
      `SELECT name, theme FROM sections WHERE id = ?`,
      [sectionId]
    );

    successResponse(res, {
      section: secRows[0] || null,
      flowers,
    });
  } catch (err) {
    errorResponse(res, err);
  }
};
