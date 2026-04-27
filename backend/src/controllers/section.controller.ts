import { Request, Response } from 'express';
import { v4 as uuidv4 } from 'uuid';
import { RowDataPacket } from 'mysql2';
import { pool } from '../config/db.js';
import { successResponse, errorResponse } from '../utils/response.js';
import { AuthRequest } from '../types/index.js';

export const listSections = async (_req: Request, res: Response) => {
  try {
    const [rows] = await pool.execute<RowDataPacket[]>(
      `SELECT s.id, s.name, s.code, s.theme, s.created_at,
              COUNT(u.id) AS member_count
       FROM sections s
       LEFT JOIN users u ON u.section_id = s.id
       GROUP BY s.id`
    );
    successResponse(res, rows);
  } catch (err) {
    errorResponse(res, err);
  }
};

export const createSection = async (req: Request, res: Response) => {
  const { name, code, theme } = req.body as { name: string; code: string; theme: string };
  try {
    const id = uuidv4();
    await pool.execute(
      `INSERT INTO sections (id, name, code, theme) VALUES (?, ?, ?, ?)`,
      [id, name, code, theme || 'SPRING']
    );
    successResponse(res, { id, name, code, theme: theme || 'SPRING' }, 201);
  } catch (err) {
    errorResponse(res, err);
  }
};

export const deleteSection = async (req: Request, res: Response) => {
  const { id } = req.params;
  try {
    await pool.execute(`DELETE FROM sections WHERE id = ?`, [id]);
    successResponse(res, { deleted: true });
  } catch (err) {
    errorResponse(res, err);
  }
};

export const updateTheme = async (req: AuthRequest, res: Response) => {
  const { id } = req.params;
  const { theme } = req.body as { theme: string };
  try {
    await pool.execute(`UPDATE sections SET theme = ? WHERE id = ?`, [theme, id]);
    successResponse(res, { updated: true });
  } catch (err) {
    errorResponse(res, err);
  }
};
