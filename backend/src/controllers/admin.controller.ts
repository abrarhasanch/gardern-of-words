import { Request, Response } from 'express';
import { RowDataPacket } from 'mysql2';
import { pool } from '../config/db.js';
import { successResponse, errorResponse } from '../utils/response.js';

export const getStats = async (_req: Request, res: Response) => {
  try {
    const [[totals]] = await pool.execute<RowDataPacket[]>(
      `SELECT
         (SELECT COUNT(*) FROM sections) AS total_sections,
         (SELECT COUNT(*) FROM users WHERE role = 'STUDENT') AS total_students,
         (SELECT COUNT(*) FROM messages) AS total_messages,
         (SELECT COUNT(*) FROM reactions) AS total_reactions`
    );

    const [recentActivity] = await pool.execute<RowDataPacket[]>(
      `SELECT m.id, m.content, m.created_at,
              u.name AS receiver_name, s.name AS section_name
       FROM messages m
       JOIN users u ON u.id = m.receiver_id
       JOIN sections s ON s.id = u.section_id
       ORDER BY m.created_at DESC LIMIT 10`
    );

    const [msgPerSection] = await pool.execute<RowDataPacket[]>(
      `SELECT s.name, COUNT(m.id) AS message_count
       FROM sections s
       LEFT JOIN users u ON u.section_id = s.id
       LEFT JOIN messages m ON m.receiver_id = u.id
       GROUP BY s.id, s.name`
    );

    successResponse(res, { totals, recentActivity, msgPerSection });
  } catch (err) {
    errorResponse(res, err);
  }
};

export const listUsers = async (req: Request, res: Response) => {
  const { search, sectionId } = req.query as { search?: string; sectionId?: string };
  try {
    const conditions: string[] = ['u.role = "STUDENT"'];
    const params: (string | number)[] = [];
    if (search) { conditions.push('(u.name LIKE ? OR u.email LIKE ?)'); params.push(`%${search}%`, `%${search}%`); }
    if (sectionId) { conditions.push('u.section_id = ?'); params.push(sectionId); }

    const [rows] = await pool.execute<RowDataPacket[]>(
      `SELECT u.id, u.name, u.email, u.role, u.flower_color, u.created_at,
              s.name AS section_name
       FROM users u
       LEFT JOIN sections s ON s.id = u.section_id
       WHERE ${conditions.join(' AND ')}
       ORDER BY u.created_at DESC`,
      params
    );
    successResponse(res, rows);
  } catch (err) {
    errorResponse(res, err);
  }
};

export const deleteUser = async (req: Request, res: Response) => {
  const { id } = req.params;
  try {
    await pool.execute(`DELETE FROM users WHERE id = ? AND role = 'STUDENT'`, [id]);
    successResponse(res, { deleted: true });
  } catch (err) {
    errorResponse(res, err);
  }
};

export const listMessages = async (req: Request, res: Response) => {
  const { sectionId, date } = req.query as { sectionId?: string; date?: string };
  try {
    const conditions: string[] = [];
    const params: (string | number)[] = [];
    if (sectionId) { conditions.push('s.id = ?'); params.push(sectionId); }
    if (date) { conditions.push('DATE(m.created_at) = ?'); params.push(date); }
    const where = conditions.length ? `WHERE ${conditions.join(' AND ')}` : '';

    const [rows] = await pool.execute<RowDataPacket[]>(
      `SELECT m.id, m.content, m.is_anonymous, m.is_featured,
              m.time_capsule_unlock_at, m.created_at,
              recv.name AS receiver_name, s.name AS section_name
       FROM messages m
       JOIN users recv ON recv.id = m.receiver_id
       JOIN sections s ON s.id = recv.section_id
       ${where}
       ORDER BY m.created_at DESC`,
      params
    );
    successResponse(res, rows);
  } catch (err) {
    errorResponse(res, err);
  }
};

export const featureMessage = async (req: Request, res: Response) => {
  const { id } = req.params;
  const { featured } = req.body as { featured: boolean };
  try {
    await pool.execute(`UPDATE messages SET is_featured = ? WHERE id = ?`, [featured ? 1 : 0, id]);
    successResponse(res, { updated: true });
  } catch (err) {
    errorResponse(res, err);
  }
};

export const deleteMessage = async (req: Request, res: Response) => {
  const { id } = req.params;
  try {
    await pool.execute(`DELETE FROM messages WHERE id = ?`, [id]);
    successResponse(res, { deleted: true });
  } catch (err) {
    errorResponse(res, err);
  }
};

export const exportSection = async (req: Request, res: Response) => {
  const { id } = req.params;
  const { format } = req.query as { format?: string };

  try {
    const [rows] = await pool.execute<RowDataPacket[]>(
      `SELECT m.id, m.content, m.is_anonymous, m.is_featured, m.created_at,
              recv.name AS receiver, s.name AS section
       FROM messages m
       JOIN users recv ON recv.id = m.receiver_id
       JOIN sections s ON s.id = recv.section_id
       WHERE recv.section_id = ?
       ORDER BY m.created_at DESC`,
      [id]
    );

    if (format === 'csv') {
      const header = 'id,receiver,section,content,anonymous,featured,created_at\n';
      const csv = (rows as RowDataPacket[]).map(r =>
        `"${r['id']}","${r['receiver']}","${r['section']}","${(r['content'] as string).replace(/"/g, '""')}",${r['is_anonymous']},${r['is_featured']},"${r['created_at']}"`
      ).join('\n');
      res.setHeader('Content-Type', 'text/csv');
      res.setHeader('Content-Disposition', `attachment; filename="section-${id}.csv"`);
      res.send(header + csv);
    } else {
      res.setHeader('Content-Type', 'application/json');
      res.setHeader('Content-Disposition', `attachment; filename="section-${id}.json"`);
      res.json(rows);
    }
  } catch (err) {
    errorResponse(res, err);
  }
};
