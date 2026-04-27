import 'dotenv/config';
import express from 'express';
import cors from 'cors';
import helmet from 'helmet';
import rateLimit from 'express-rate-limit';

import authRoutes     from './routes/auth.routes.js';
import sectionRoutes  from './routes/section.routes.js';
import gardenRoutes   from './routes/garden.routes.js';
import messageRoutes  from './routes/message.routes.js';
import reactionRoutes from './routes/reaction.routes.js';
import adminRoutes    from './routes/admin.routes.js';

const app = express();

app.use(helmet());
app.use(cors({
  origin: (origin, cb) => {
    const allowed = [
      process.env.FRONTEND_URL,
      'http://localhost:3000',
      'http://localhost:3001',
      'http://localhost:3002',
      'http://localhost:3003',
      'http://localhost:3004',
      'http://localhost:3005',
    ].filter(Boolean);
    if (!origin || allowed.includes(origin)) return cb(null, true);
    cb(new Error('Not allowed by CORS'));
  },
  credentials: true,
}));
app.use(express.json({ limit: '1mb' }));
app.use(rateLimit({ windowMs: 15 * 60 * 1000, max: 100 }));

app.use('/api/auth',      authRoutes);
app.use('/api/sections',  sectionRoutes);
app.use('/api/garden',    gardenRoutes);
app.use('/api/messages',  messageRoutes);
app.use('/api/reactions', reactionRoutes);
app.use('/api/admin',     adminRoutes);

app.get('/health', (_req, res) => {
  res.json({ status: 'ok', timestamp: new Date().toISOString() });
});

const PORT = Number(process.env.PORT) || 3001;
app.listen(PORT, () => {
  console.log(`Server running on port ${PORT}`);
});

export default app;
