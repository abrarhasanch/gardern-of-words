# Garden of Words

A living digital garden where students leave messages for each other. Each student is a flower — messages make it grow.

---

## Projects

| Directory  | Stack                              |
|------------|------------------------------------|
| `backend/` | Express + TypeScript + MySQL (mysql2) |
| `frontend/`| Next.js 14 + Tailwind + React Three Fiber |

---

## Backend Setup

### 1. Database (local dev)

```bash
mysql -u root -p < backend/sql/schema.sql
```

For shared hosting: paste `backend/sql/schema.sql` into phpMyAdmin → SQL tab → Run.

### 2. Environment

```bash
cp backend/.env.example backend/.env
# Fill in DB_HOST, DB_USER, DB_PASSWORD, DB_NAME, JWT_SECRET
```

`JWT_SECRET` must be at least 64 random characters.

### 3. Install & seed

```bash
cd backend
npm install
npm run seed    # creates tables + demo data
```

### 4. Dev server

```bash
npm run dev     # ts-node with nodemon, port 3001
```

### 5. Production (PM2 on shared hosting)

```bash
npm run build
pm2 start ecosystem.config.js
pm2 save
pm2 startup
```

### Environment variables

| Variable         | Description                              |
|------------------|------------------------------------------|
| `PORT`           | Server port (default 3001)               |
| `DB_HOST`        | MySQL host                               |
| `DB_PORT`        | MySQL port (default 3306)                |
| `DB_USER`        | MySQL user                               |
| `DB_PASSWORD`    | MySQL password                           |
| `DB_NAME`        | Database name (`digital_garden`)         |
| `JWT_SECRET`     | 64+ char random string                   |
| `JWT_EXPIRES_IN` | Token TTL (default `7d`)                 |
| `FRONTEND_URL`   | Allowed CORS origin                      |

---

## Frontend Setup

### 1. Environment

```bash
cp frontend/.env.local.example frontend/.env.local
# Set NEXT_PUBLIC_API_URL=https://your-api-domain.com
```

### 2. Install & dev

```bash
cd frontend
npm install --legacy-peer-deps
npm run dev     # port 3000
```

### 3. Deploy to Vercel

1. Push repo to GitHub
2. Import to Vercel → select `frontend/` as root directory
3. Add env var: `NEXT_PUBLIC_API_URL` → your backend URL

---

## Seed accounts

After running `npm run seed`:

| Role    | Email               | Password     |
|---------|---------------------|--------------|
| Admin   | admin@garden.app    | Admin@1234   |
| Student | student1@garden.app | Student@1234 |
| Student | student7@garden.app | Student@1234 |

Section codes: `CSE25A` (Spring theme) · `CSE25B` (Night theme)

---

## API endpoints

```
POST /api/auth/register
POST /api/auth/login
GET  /api/auth/me

GET  /api/garden/:sectionId

GET  /api/messages/:userId
POST /api/messages

POST /api/reactions/:messageId

GET  /api/sections              (admin)
POST /api/sections              (admin)
DELETE /api/sections/:id        (admin)
PATCH /api/sections/:id/theme   (admin)

GET  /api/admin/stats
GET  /api/admin/users
DELETE /api/admin/users/:id
GET  /api/admin/messages
PATCH /api/admin/messages/:id/feature
DELETE /api/admin/messages/:id
GET  /api/admin/sections/:id/export?format=json|csv

GET  /health
```
