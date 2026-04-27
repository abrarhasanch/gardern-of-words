import { Request, Response } from 'express';
import { v4 as uuidv4 } from 'uuid';
import bcrypt from 'bcryptjs';
import jwt, { SignOptions } from 'jsonwebtoken';
import { RowDataPacket } from 'mysql2';
import { pool } from '../config/db.js';
import { successResponse, errorResponse } from '../utils/response.js';
import { AuthRequest } from '../types/index.js';

const COLORS = ['#e879a3','#f97316','#a78bfa','#60a5fa','#34d399','#fb923c','#f472b6','#818cf8'];

export const register = async (req: Request, res: Response) => {
  const { name, email, password, sectionCode } = req.body as {
    name: string; email: string; password: string; sectionCode: string;
  };

  try {
    const [secRows] = await pool.execute<RowDataPacket[]>(
      `SELECT id FROM sections WHERE code = ?`,
      [sectionCode]
    );
    if (!secRows[0]) { errorResponse(res, new Error('Invalid section code'), 400); return; }

    const [existing] = await pool.execute<RowDataPacket[]>(
      `SELECT id FROM users WHERE email = ?`,
      [email]
    );
    if ((existing as RowDataPacket[]).length > 0) {
      errorResponse(res, new Error('Email already registered'), 409); return;
    }

    const hash = await bcrypt.hash(password, 12);
    const id = uuidv4();
    const color = COLORS[Math.floor(Math.random() * COLORS.length)];
    const sectionId = secRows[0]['id'] as string;

    await pool.execute(
      `INSERT INTO users (id, name, email, password, section_id, flower_color) VALUES (?, ?, ?, ?, ?, ?)`,
      [id, name, email, hash, sectionId, color]
    );

    const token = jwt.sign(
      { userId: id, email, role: 'STUDENT', sectionId },
      process.env.JWT_SECRET as string,
      { expiresIn: (process.env.JWT_EXPIRES_IN || '7d') as SignOptions['expiresIn'] }
    );

    successResponse(res, { token, user: { id, name, email, role: 'STUDENT', sectionId, flowerColor: color } }, 201);
  } catch (err) {
    errorResponse(res, err);
  }
};

export const login = async (req: Request, res: Response) => {
  const { email, password } = req.body as { email: string; password: string };

  try {
    const [rows] = await pool.execute<RowDataPacket[]>(
      `SELECT id, name, email, password, role, section_id, flower_color FROM users WHERE email = ?`,
      [email]
    );

    const user = rows[0];
    if (!user) { errorResponse(res, new Error('Invalid credentials'), 401); return; }

    const valid = await bcrypt.compare(password, user['password'] as string);
    if (!valid) { errorResponse(res, new Error('Invalid credentials'), 401); return; }

    const token = jwt.sign(
      { userId: user['id'], email, role: user['role'], sectionId: user['section_id'] },
      process.env.JWT_SECRET as string,
      { expiresIn: (process.env.JWT_EXPIRES_IN || '7d') as SignOptions['expiresIn'] }
    );

    successResponse(res, {
      token,
      user: {
        id: user['id'],
        name: user['name'],
        email: user['email'],
        role: user['role'],
        sectionId: user['section_id'],
        flowerColor: user['flower_color'],
      },
    });
  } catch (err) {
    errorResponse(res, err);
  }
};

export const me = async (req: AuthRequest, res: Response) => {
  try {
    const [rows] = await pool.execute<RowDataPacket[]>(
      `SELECT id, name, email, role, section_id, flower_color, created_at FROM users WHERE id = ?`,
      [req.user.userId]
    );
    if (!rows[0]) { errorResponse(res, new Error('User not found'), 404); return; }
    successResponse(res, rows[0]);
  } catch (err) {
    errorResponse(res, err);
  }
};
