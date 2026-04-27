import 'dotenv/config';
import fs from 'fs';
import path from 'path';
import bcrypt from 'bcryptjs';
import { v4 as uuidv4 } from 'uuid';
import { pool } from './config/db.js';

const COLORS = ['#e879a3','#f97316','#a78bfa','#60a5fa','#34d399','#fb923c','#f472b6','#818cf8'];

async function runSchema() {
  const sql = fs.readFileSync(path.join(__dirname, '../sql/schema.sql'), 'utf8');
  const statements = sql
    .split(';')
    .map(s => s.trim())
    .filter(s => s.length > 0)
    .filter(s => !/^(USE|CREATE DATABASE)/i.test(s));
  for (const stmt of statements) {
    try { await pool.execute(stmt); } catch (e: unknown) {
      const code = (e as { code?: string }).code;
      if (!['ER_TABLE_EXISTS_ERROR','ER_DUP_KEYNAME','ER_DUP_ENTRY'].includes(code || '')) throw e;
    }
  }
  console.log('Schema ready');
}

async function seed() {
  await runSchema();

  const adminHash = await bcrypt.hash('Admin@1234', 12);
  const adminId = 'usr_admin_001';
  await pool.execute(
    `INSERT IGNORE INTO users (id, name, email, password, role) VALUES (?, ?, ?, ?, ?)`,
    [adminId, 'Garden Admin', 'admin@garden.app', adminHash, 'ADMIN']
  );

  const sections = [
    { id: 'sec_001', name: 'CSE-2025-A', code: 'CSE25A', theme: 'SPRING' },
    { id: 'sec_002', name: 'CSE-2025-B', code: 'CSE25B', theme: 'NIGHT' },
  ];
  for (const s of sections) {
    await pool.execute(
      `INSERT IGNORE INTO sections (id, name, code, theme) VALUES (?, ?, ?, ?)`,
      [s.id, s.name, s.code, s.theme]
    );
  }

  const studentPassword = await bcrypt.hash('Student@1234', 12);

  const studentNames = [
    'Aisha Rahman', 'Bilal Hossain', 'Cynthia Chowdhury', 'Dawud Ahmed',
    'Elham Begum', 'Farhan Islam', 'Gulnar Parveen', 'Hamza Karim',
    'Iman Sultana', 'Jalal Uddin', 'Kohinoor Akter', 'Layla Miah',
  ];

  const studentIds: string[] = [];
  for (let i = 0; i < studentNames.length; i++) {
    const sectionId = i < 6 ? 'sec_001' : 'sec_002';
    const id = uuidv4();
    studentIds.push(id);
    const email = `student${i + 1}@garden.app`;
    const color = COLORS[i % COLORS.length];
    await pool.execute(
      `INSERT IGNORE INTO users (id, name, email, password, section_id, flower_color) VALUES (?, ?, ?, ?, ?, ?)`,
      [id, studentNames[i], email, studentPassword, sectionId, color]
    );
  }

  const messages = [
    'Your kindness lights up every room you enter.',
    'I hope you know how much your smile means to all of us.',
    'Thank you for always being there when things got hard.',
    'You have a gift for making complicated things feel simple.',
    'The way you laughed during finals week kept us all sane.',
    'You are going to do incredible things after graduation.',
    'I will always remember our late-night study sessions.',
    'Your dedication inspired me to work harder every day.',
    'You have no idea how many people look up to you.',
    'Best lab partner I could have ever asked for.',
    'Your presentation on distributed systems was legendary.',
    'I learned more from you than from any textbook.',
    'Thank you for sharing your notes that one chaotic week.',
    'You make every group project actually enjoyable.',
    'Wishing you all the luck in the world on your journey.',
  ];

  for (let i = 0; i < studentIds.length; i++) {
    const sectionStudents = studentIds.filter((_, idx) =>
      (i < 6 && idx < 6) || (i >= 6 && idx >= 6)
    );
    const msgCount = 5 + (i % 11);
    for (let j = 0; j < msgCount; j++) {
      const senderId = sectionStudents[(i + j + 1) % sectionStudents.length];
      const content = messages[(i + j) % messages.length];
      const isAnon = j % 3 === 0 ? 1 : 0;
      await pool.execute(
        `INSERT INTO messages (id, sender_id, receiver_id, content, is_anonymous) VALUES (?, ?, ?, ?, ?)`,
        [uuidv4(), senderId, studentIds[i], content, isAnon]
      );
    }
  }

  const [msgRows] = await pool.execute(`SELECT id FROM messages LIMIT 20`) as [{ id: string }[], unknown];
  for (const msg of msgRows as { id: string }[]) {
    const reactingUser = studentIds[Math.floor(Math.random() * studentIds.length)];
    const emojis = ['❤️', '🌟', '🎉'];
    const emoji = emojis[Math.floor(Math.random() * emojis.length)];
    await pool.execute(
      `INSERT IGNORE INTO reactions (id, message_id, user_id, emoji) VALUES (?, ?, ?, ?)`,
      [uuidv4(), msg.id, reactingUser, emoji]
    );
  }

  console.log('Seed complete');
  await pool.end();
}

seed().catch(err => { console.error(err); process.exit(1); });
