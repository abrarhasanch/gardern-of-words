import mysql from 'mysql2/promise';
import dotenv from 'dotenv';

dotenv.config();

const baseConfig = {
  user:               process.env.DB_USER     || 'root',
  password:           process.env.DB_PASSWORD || '',
  database:           process.env.DB_NAME     || 'digital_garden',
  connectionLimit:    10,
  waitForConnections: true,
  queueLimit:         0,
  charset:            'utf8mb4',
};

export const pool = mysql.createPool(
  process.env.DB_SOCKET
    ? { ...baseConfig, socketPath: process.env.DB_SOCKET }
    : { ...baseConfig, host: process.env.DB_HOST || 'localhost', port: Number(process.env.DB_PORT) || 3306 }
);
