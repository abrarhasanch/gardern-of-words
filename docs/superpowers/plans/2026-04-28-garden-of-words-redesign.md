# Garden of Words — Full Redesign & Integration Plan

> **For agentic workers:** REQUIRED SUB-SKILL: Use superpowers:subagent-driven-development (recommended) or superpowers:executing-plans to implement this plan task-by-task. Steps use checkbox (`- [ ]`) syntax for tracking.

**Goal:** Full redesign of Garden of Words — botanical design system, all backend TypeScript bugs fixed, search + 3D toggle wired, pages and modals fully rebuilt.

**Architecture:** Foundation first (design system → backend fixes → store), then pages top-down (landing → auth → garden → modal → admin). Each task is independently committable. Backend fixes (Task 2) are independent and can run parallel to frontend Tasks 3–4.

**Tech Stack:** Next.js 14 App Router, Express 5 + TypeScript 6, MySQL2, Zustand, SWR, Framer Motion, React Three Fiber, Tailwind CSS 3.

---

## File Map

| File | Action |
|------|--------|
| `frontend/app/globals.css` | Modify — new palette, grain, keyframes |
| `frontend/app/layout.tsx` | Modify — Playfair Display + Nunito fonts |
| `backend/src/utils/handler.ts` | **Create** — `h()` / `ah()` typed wrappers |
| `backend/src/routes/auth.routes.ts` | Modify — remove `as never` |
| `backend/src/routes/section.routes.ts` | Modify — remove `as never` |
| `backend/src/routes/garden.routes.ts` | Modify — remove `as never` |
| `backend/src/routes/message.routes.ts` | Modify — remove `as never` |
| `backend/src/routes/reaction.routes.ts` | Modify — remove `as never` |
| `backend/src/routes/admin.routes.ts` | Modify — remove `as never` |
| `frontend/store/garden.store.ts` | Modify — add `viewMode` |
| `frontend/components/ui/Button.tsx` | Modify — new color tokens |
| `frontend/components/ui/Input.tsx` | Modify — warm border restyle |
| `frontend/components/ui/Card.tsx` | Modify — paper/mist tokens |
| `frontend/app/page.tsx` | Modify — asymmetric hero, demo flowers |
| `frontend/app/(auth)/login/page.tsx` | Modify — split botanical layout |
| `frontend/app/(auth)/register/page.tsx` | Modify — split botanical layout |
| `frontend/components/garden/CloudsAnimation.tsx` | Modify — pure CSS rebuild |
| `frontend/components/garden/GardenScene.tsx` | Modify — add `selectedUserId` prop |
| `frontend/components/garden/FlowerMesh.tsx` | Modify — glow on selected |
| `frontend/components/garden/GardenCanvas.tsx` | Modify — sun easter egg, visual polish |
| `frontend/components/garden/GardenHUD.tsx` | Modify — redesign + search + 3D toggle |
| `frontend/app/(main)/garden/[sectionId]/page.tsx` | Modify — wire search + viewMode |
| `frontend/components/modal/MessageCard.tsx` | Modify — accent bar, new style |
| `frontend/components/modal/FlowerModal.tsx` | Modify — full redesign + TS fix |
| `frontend/app/admin/page.tsx` | Modify — fix export auth |

---

## Task 1: Design System Foundation

**Files:**
- Modify: `frontend/app/globals.css`
- Modify: `frontend/app/layout.tsx`

- [ ] **Step 1: Replace globals.css**

```css
/* frontend/app/globals.css */
@tailwind base;
@tailwind components;
@tailwind utilities;

:root {
  --cream:      #fdf6e8;
  --forest:     #1e2d1f;
  --rose:       #c85a6e;
  --sage:       #5a8c6a;
  --amber:      #e8a23c;
  --paper:      #fffbf2;
  --mist:       #f0e8d8;
  /* backward-compat aliases */
  --accent:     var(--rose);
  --background: var(--cream);
  --foreground: var(--forest);
}

body {
  color: var(--foreground);
  background: var(--background);
  font-family: var(--font-nunito), 'Nunito', system-ui, sans-serif;
}

h1, h2, h3 {
  font-family: var(--font-playfair), 'Playfair Display', Georgia, serif;
}

@layer utilities {
  .text-balance { text-wrap: balance; }
}

/* Grain texture overlay */
.grain-overlay {
  position: fixed;
  inset: 0;
  pointer-events: none;
  z-index: 9999;
  opacity: 0.035;
  background-image: url("data:image/svg+xml,%3Csvg viewBox='0 0 256 256' xmlns='http://www.w3.org/2000/svg'%3E%3Cfilter id='noise'%3E%3CfeTurbulence type='fractalNoise' baseFrequency='0.9' numOctaves='4' stitchTiles='stitch'/%3E%3C/filter%3E%3Crect width='100%25' height='100%25' filter='url(%23noise)'/%3E%3C/svg%3E");
  background-size: 256px 256px;
}

/* Radial glow for landing demo flowers */
.bg-radial-glow {
  background: radial-gradient(ellipse at 60% 75%, rgba(200,90,110,0.15) 0%, rgba(232,162,60,0.08) 45%, transparent 70%);
}

/* === Garden 2D animations === */

@keyframes sway {
  0%, 100% { transform: rotate(0deg); }
  25%       { transform: rotate(2deg); }
  75%       { transform: rotate(-2deg); }
}

.animate-sway {
  animation: sway 3s ease-in-out infinite;
  transform-origin: bottom center;
}

@keyframes soft-glow {
  0%, 100% {
    filter: drop-shadow(0 0 8px rgba(255,220,0,1))
            drop-shadow(0 0 16px rgba(255,180,0,1))
            drop-shadow(0 0 24px rgba(255,140,0,0.9));
  }
  50% {
    filter: drop-shadow(0 0 12px rgba(255,240,50,1))
            drop-shadow(0 0 24px rgba(255,200,0,1))
            drop-shadow(0 0 36px rgba(255,160,0,1));
  }
}

.flower-selected-glow {
  animation: soft-glow 2.5s ease-in-out infinite;
}

.flower-hover-glow:hover {
  filter: drop-shadow(0 0 8px rgba(255,220,0,1))
          drop-shadow(0 0 16px rgba(255,180,0,1))
          drop-shadow(0 0 24px rgba(255,140,0,0.9));
  transition: filter 0.3s ease-in-out;
}

.cursor-shovel { cursor: crosshair; }

/* Cloud pure-CSS drift */
@keyframes drift {
  from { transform: translateX(-200px); }
  to   { transform: translateX(calc(100vw + 200px)); }
}

/* Sun easter egg blink */
@keyframes sun-blink {
  0%, 80%, 100% { opacity: 1; }
  85%            { opacity: 0.15; }
  90%            { opacity: 1; }
  93%            { opacity: 0.15; }
  96%            { opacity: 1; }
}
.sun-blink { animation: sun-blink 3s ease-in-out infinite; }

/* Primary CTA pulse */
@keyframes btn-pulse {
  0%, 100% { box-shadow: 0 8px 25px -5px rgba(200,90,110,0.40); }
  50%       { box-shadow: 0 12px 35px -5px rgba(200,90,110,0.65); }
}
.btn-pulse { animation: btn-pulse 2.5s ease-in-out infinite; }
```

- [ ] **Step 2: Replace layout.tsx**

```tsx
// frontend/app/layout.tsx
import type { Metadata } from 'next';
import { Playfair_Display, Nunito } from 'next/font/google';
import './globals.css';
import { ToastProvider } from '@/components/ui/Toast';

const playfair = Playfair_Display({
  subsets: ['latin'],
  variable: '--font-playfair',
  display: 'swap',
  weight: ['600', '700'],
});

const nunito = Nunito({
  subsets: ['latin'],
  variable: '--font-nunito',
  display: 'swap',
  weight: ['400', '500', '600'],
});

export const metadata: Metadata = {
  title: 'Garden of Words',
  description: 'Leave a piece of your heart. Forever.',
};

export default function RootLayout({ children }: { children: React.ReactNode }) {
  return (
    <html lang="en">
      <body className={`${playfair.variable} ${nunito.variable} antialiased`}>
        <ToastProvider />
        {children}
      </body>
    </html>
  );
}
```

- [ ] **Step 3: Verify TypeScript**

```bash
cd frontend && npx tsc --noEmit 2>&1 | head -30
```
Expected: 0 errors (or only pre-existing unrelated errors).

- [ ] **Step 4: Commit**

```bash
git add frontend/app/globals.css frontend/app/layout.tsx
git commit -m "design: add botanical design system — Playfair/Nunito, new palette, grain, keyframes"
```

---

## Task 2: Backend Handler Wrapper + Route Fixes

**Files:**
- Create: `backend/src/utils/handler.ts`
- Modify: `backend/src/routes/auth.routes.ts`
- Modify: `backend/src/routes/section.routes.ts`
- Modify: `backend/src/routes/garden.routes.ts`
- Modify: `backend/src/routes/message.routes.ts`
- Modify: `backend/src/routes/reaction.routes.ts`
- Modify: `backend/src/routes/admin.routes.ts`

- [ ] **Step 1: Create handler.ts**

```ts
// backend/src/utils/handler.ts
import { Request, Response, RequestHandler } from 'express';
import { AuthRequest } from '../types/index';

/** Wrap a public (unauthenticated) async controller as a typed RequestHandler. */
export const h = (
  fn: (req: Request, res: Response) => Promise<void>,
): RequestHandler => fn as unknown as RequestHandler;

/** Wrap an authenticated async controller (req.user present) as a typed RequestHandler. */
export const ah = (
  fn: (req: AuthRequest, res: Response) => Promise<void>,
): RequestHandler => fn as unknown as RequestHandler;
```

- [ ] **Step 2: Replace auth.routes.ts**

```ts
// backend/src/routes/auth.routes.ts
import { Router } from 'express';
import { z } from 'zod';
import { register, login, me } from '../controllers/auth.controller';
import { authenticate } from '../middleware/auth.middleware';
import { validate } from '../middleware/validate.middleware';
import { h, ah } from '../utils/handler';

const router = Router();

const registerSchema = z.object({
  name:        z.string().min(2).max(100),
  email:       z.string().email(),
  password:    z.string().min(8).max(72),
  sectionCode: z.string().min(3).max(20),
});

const loginSchema = z.object({
  email:    z.string().email(),
  password: z.string().min(1),
});

router.post('/register', validate(registerSchema), h(register));
router.post('/login',    validate(loginSchema),    h(login));
router.get('/me',        authenticate as never,    ah(me));

export default router;
```

Note: `authenticate` still uses `as never` once here — it is a middleware whose signature matches `RequestHandler` but TypeScript's strict generic check on Express 5 requires it. The `as never` on middleware (not controllers) is acceptable and limited to one spot per middleware.

- [ ] **Step 3: Replace section.routes.ts**

```ts
// backend/src/routes/section.routes.ts
import { Router } from 'express';
import { z } from 'zod';
import { listSections, createSection, deleteSection, updateTheme } from '../controllers/section.controller';
import { authenticate, requireAdmin } from '../middleware/auth.middleware';
import { validate } from '../middleware/validate.middleware';
import { h, ah } from '../utils/handler';

const router = Router();

const createSchema = z.object({
  name:  z.string().min(2).max(100),
  code:  z.string().min(3).max(20).regex(/^[A-Z0-9]+$/i),
  theme: z.enum(['SPRING', 'FANTASY', 'NIGHT', 'AUTUMN']).optional(),
});

const themeSchema = z.object({
  theme: z.enum(['SPRING', 'FANTASY', 'NIGHT', 'AUTUMN']),
});

router.get('/',           authenticate as never, requireAdmin as never, h(listSections));
router.post('/',          authenticate as never, requireAdmin as never, validate(createSchema), h(createSection));
router.delete('/:id',     authenticate as never, requireAdmin as never, h(deleteSection));
router.patch('/:id/theme',authenticate as never, requireAdmin as never, validate(themeSchema), ah(updateTheme));

export default router;
```

- [ ] **Step 4: Replace garden.routes.ts**

```ts
// backend/src/routes/garden.routes.ts
import { Router } from 'express';
import { getGarden } from '../controllers/garden.controller';
import { authenticate } from '../middleware/auth.middleware';
import { ah } from '../utils/handler';

const router = Router();

router.get('/:sectionId', authenticate as never, ah(getGarden));

export default router;
```

- [ ] **Step 5: Replace message.routes.ts**

```ts
// backend/src/routes/message.routes.ts
import { Router } from 'express';
import { z } from 'zod';
import { getMessages, createMessage } from '../controllers/message.controller';
import { authenticate } from '../middleware/auth.middleware';
import { validate } from '../middleware/validate.middleware';
import { ah } from '../utils/handler';

const router = Router();

const createSchema = z.object({
  receiverId:          z.string().uuid(),
  content:             z.string().min(1).max(300),
  isAnonymous:         z.boolean().default(false),
  timeCapsuleUnlockAt: z.string().datetime().optional(),
});

router.get('/:userId', authenticate as never, ah(getMessages));
router.post('/',       authenticate as never, validate(createSchema), ah(createMessage));

export default router;
```

- [ ] **Step 6: Replace reaction.routes.ts**

```ts
// backend/src/routes/reaction.routes.ts
import { Router } from 'express';
import { z } from 'zod';
import { toggleReaction } from '../controllers/reaction.controller';
import { authenticate } from '../middleware/auth.middleware';
import { validate } from '../middleware/validate.middleware';
import { ah } from '../utils/handler';

const router = Router();

const emojiSchema = z.object({
  emoji: z.enum(['❤️', '🌟', '🎉']),
});

router.post('/:messageId', authenticate as never, validate(emojiSchema), ah(toggleReaction));

export default router;
```

- [ ] **Step 7: Replace admin.routes.ts**

```ts
// backend/src/routes/admin.routes.ts
import { Router, RequestHandler } from 'express';
import {
  getStats, listUsers, deleteUser,
  listMessages, featureMessage, deleteMessage, exportSection,
} from '../controllers/admin.controller';
import { authenticate, requireAdmin } from '../middleware/auth.middleware';
import { h } from '../utils/handler';

const router = Router();

router.use(authenticate as RequestHandler, requireAdmin as RequestHandler);

router.get('/stats',                  h(getStats));
router.get('/users',                  h(listUsers));
router.delete('/users/:id',           h(deleteUser));
router.get('/messages',               h(listMessages));
router.patch('/messages/:id/feature', h(featureMessage));
router.delete('/messages/:id',        h(deleteMessage));
router.get('/sections/:id/export',    h(exportSection));

export default router;
```

- [ ] **Step 8: Verify backend TypeScript**

```bash
cd backend && npx tsc --noEmit 2>&1 | head -30
```
Expected: significantly fewer or zero errors. If `as never` errors remain, they are only on the middleware lines.

- [ ] **Step 9: Commit**

```bash
git add backend/src/utils/handler.ts backend/src/routes/
git commit -m "fix(backend): replace as-never casts with typed h()/ah() handler wrappers"
```

---

## Task 3: Garden Store — viewMode

**Files:**
- Modify: `frontend/store/garden.store.ts`

- [ ] **Step 1: Replace garden.store.ts**

```ts
// frontend/store/garden.store.ts
import { create } from 'zustand';

export type Badge = 'MOST_LOVED' | 'FEATURED' | 'NEW_BLOOM' | 'STORYTELLER';
export type Theme = 'SPRING' | 'FANTASY' | 'NIGHT' | 'AUTUMN';
export type ViewMode = '2d' | '3d';

export interface FlowerData {
  userId:       string;
  name:         string;
  flowerColor:  string;
  messageCount: number;
  joinedAt:     string;
  badges:       Badge[];
}

interface GardenState {
  flowers:      FlowerData[];
  sectionName:  string;
  theme:        Theme;
  selectedUser: string | null;
  viewMode:     ViewMode;
  setGarden:    (data: { flowers: FlowerData[]; section: { name: string; theme: Theme } | null }) => void;
  selectUser:   (userId: string | null) => void;
  setViewMode:  (mode: ViewMode) => void;
}

export const useGardenStore = create<GardenState>((set) => ({
  flowers:      [],
  sectionName:  '',
  theme:        'SPRING',
  selectedUser: null,
  viewMode:     '2d',

  setGarden: ({ flowers, section }) =>
    set({
      flowers,
      sectionName: section?.name ?? '',
      theme:       section?.theme ?? 'SPRING',
    }),

  selectUser:  (userId) => set({ selectedUser: userId }),
  setViewMode: (mode)   => set({ viewMode: mode }),
}));
```

- [ ] **Step 2: Verify TypeScript**

```bash
cd frontend && npx tsc --noEmit 2>&1 | grep store
```
Expected: no errors from store files.

- [ ] **Step 3: Commit**

```bash
git add frontend/store/garden.store.ts
git commit -m "feat(store): add viewMode field for 2D/3D garden toggle"
```

---

## Task 4: UI Primitives Restyle

**Files:**
- Modify: `frontend/components/ui/Button.tsx`
- Modify: `frontend/components/ui/Input.tsx`
- Modify: `frontend/components/ui/Card.tsx`

- [ ] **Step 1: Replace Button.tsx**

```tsx
// frontend/components/ui/Button.tsx
'use client';
import { ButtonHTMLAttributes, ReactNode } from 'react';
import { cn } from '@/lib/utils';

interface Props extends ButtonHTMLAttributes<HTMLButtonElement> {
  variant?: 'primary' | 'secondary' | 'ghost' | 'danger';
  size?:    'sm' | 'md' | 'lg';
  children: ReactNode;
}

const variants = {
  primary:   'bg-[--rose] text-white hover:opacity-90',
  secondary: 'border border-[--rose] text-[--rose] hover:bg-[--rose]/10',
  ghost:     'text-[--forest]/70 hover:bg-[--mist]',
  danger:    'bg-red-500 text-white hover:bg-red-600',
};

const sizes = {
  sm: 'px-3 py-1.5 text-sm',
  md: 'px-4 py-2 text-sm',
  lg: 'px-6 py-3 text-base',
};

export function Button({ variant = 'primary', size = 'md', className, children, ...props }: Props) {
  return (
    <button
      className={cn(
        'inline-flex items-center justify-center gap-2 rounded-full font-medium transition-all disabled:opacity-50 disabled:cursor-not-allowed',
        variants[variant], sizes[size], className
      )}
      {...props}
    >
      {children}
    </button>
  );
}
```

- [ ] **Step 2: Replace Input.tsx**

```tsx
// frontend/components/ui/Input.tsx
'use client';
import { InputHTMLAttributes, forwardRef } from 'react';
import { cn } from '@/lib/utils';

interface Props extends InputHTMLAttributes<HTMLInputElement> {
  label?: string;
  error?: string;
}

export const Input = forwardRef<HTMLInputElement, Props>(
  ({ label, error, className, ...props }, ref) => (
    <div className="flex flex-col gap-1 w-full">
      {label && (
        <label className="text-sm font-medium text-[--forest]/80">{label}</label>
      )}
      <input
        ref={ref}
        className={cn(
          'w-full rounded-xl border border-[--mist] bg-[--paper] px-4 py-3 text-sm text-[--forest] placeholder:text-[--forest]/30 outline-none focus:border-[--rose] transition-colors',
          error && 'border-red-400 focus:border-red-400',
          className
        )}
        {...props}
      />
      {error && <p className="text-xs text-red-500">{error}</p>}
    </div>
  )
);
Input.displayName = 'Input';
```

- [ ] **Step 3: Replace Card.tsx**

```tsx
// frontend/components/ui/Card.tsx
import { ReactNode } from 'react';
import { cn } from '@/lib/utils';

interface Props {
  children:  ReactNode;
  className?: string;
}

export function Card({ children, className }: Props) {
  return (
    <div className={cn('bg-[--paper] border border-[--mist] rounded-2xl p-6', className)}>
      {children}
    </div>
  );
}
```

- [ ] **Step 4: Verify TypeScript**

```bash
cd frontend && npx tsc --noEmit 2>&1 | grep -E "components/ui"
```
Expected: no errors.

- [ ] **Step 5: Commit**

```bash
git add frontend/components/ui/
git commit -m "design: restyle Button, Input, Card with botanical design tokens"
```

---

## Task 5: Landing Page Redesign

**Files:**
- Modify: `frontend/app/page.tsx`

- [ ] **Step 1: Replace page.tsx**

```tsx
// frontend/app/page.tsx
'use client';
import { motion } from 'framer-motion';
import Link from 'next/link';
import { FlowerSprite } from '@/components/garden/FlowerSprite';

const DEMO_FLOWERS = [
  { userId: 'demo-1', flowerColor: '#c85a6e', messageCount: 18, stage: 3 as const, phase: 0 },
  { userId: 'demo-2', flowerColor: '#a78bfa', messageCount: 8,  stage: 1 as const, phase: 0.8 },
  { userId: 'demo-3', flowerColor: '#f97316', messageCount: 22, stage: 3 as const, phase: 1.6 },
];

const HOW_IT_WORKS = [
  { step: '01', icon: '🔑', title: 'Join a Section',  desc: 'Enter your unique class code to find your garden full of familiar faces.' },
  { step: '02', icon: '💌', title: 'Leave Memories',  desc: 'Write heartfelt messages — signed or anonymous — that bloom into flowers.' },
  { step: '03', icon: '🌱', title: 'Watch it Grow',   desc: 'Every message grows your flower. More love = a fuller, brighter bloom.' },
];

const THEME_CARDS = [
  { name: 'SPRING',  sky: '#87ceeb', ground: '#5a9e3a', color: '#e879a3', icon: '🌸' },
  { name: 'FANTASY', sky: '#2d1b69', ground: '#1a3a2a', color: '#a78bfa', icon: '✨' },
  { name: 'NIGHT',   sky: '#0a0a1a', ground: '#1a2a1a', color: '#60a5fa', icon: '🌙' },
  { name: 'AUTUMN',  sky: '#c2714f', ground: '#8b5e3c', color: '#f97316', icon: '🍂' },
];

const HERO_WORDS = ['Every', 'message', 'blooms', 'into', 'a', 'flower.'];

export default function LandingPage() {
  return (
    <main className="relative min-h-screen bg-[--cream] overflow-x-hidden">
      <div className="grain-overlay" />

      {/* Nav */}
      <nav className="relative z-20 flex justify-between items-center px-8 py-5">
        <span className="font-[family-name:var(--font-playfair)] text-xl font-semibold text-[--forest]">
          Garden of Words
        </span>
        <div className="flex gap-3 items-center">
          <Link href="/login" className="text-sm text-[--forest]/60 hover:text-[--forest] transition px-4 py-2 font-medium">
            Sign in
          </Link>
          <Link href="/register" className="text-sm bg-[--rose] text-white rounded-full px-5 py-2.5 hover:opacity-90 transition font-semibold shadow-md shadow-[--rose]/20">
            Join free
          </Link>
        </div>
      </nav>

      {/* Hero */}
      <section className="relative z-10 min-h-[calc(100vh-72px)] flex items-center px-8 py-16 gap-12">
        {/* Left */}
        <div className="flex-1 max-w-[560px]">
          <motion.p
            className="text-xs font-bold tracking-[0.2em] text-[--sage] uppercase mb-6"
            initial={{ opacity: 0, y: 10 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.5 }}
          >
            ✦ For graduating classes
          </motion.p>

          <h1 className="font-[family-name:var(--font-playfair)] text-[76px] leading-[1.04] font-bold text-[--forest] mb-8">
            {HERO_WORDS.map((word, i) => (
              <motion.span
                key={i}
                className="inline-block mr-[0.22em] last:text-[--rose]"
                initial={{ opacity: 0, y: 22 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ delay: 0.1 + i * 0.1, duration: 0.55, ease: [0.22, 1, 0.36, 1] }}
              >
                {word}
              </motion.span>
            ))}
          </h1>

          <motion.p
            className="text-[--forest]/65 text-lg leading-relaxed mb-10 max-w-[440px]"
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            transition={{ delay: 0.85 }}
          >
            A living digital garden where your class shares memories,
            leaves messages, and watches each other bloom — one flower at a time.
          </motion.p>

          <motion.div
            className="flex flex-wrap gap-4 items-center"
            initial={{ opacity: 0, y: 10 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ delay: 1.05 }}
          >
            <Link
              href="/login"
              className="px-8 py-3.5 rounded-full bg-[--rose] text-white font-semibold text-base hover:opacity-90 transition btn-pulse shadow-lg shadow-[--rose]/25"
            >
              Enter Your Garden
            </Link>
            <Link
              href="/register"
              className="px-8 py-3.5 rounded-full border-2 border-[--mist] text-[--forest] font-semibold text-base hover:border-[--rose] hover:text-[--rose] transition"
            >
              Create Account
            </Link>
          </motion.div>

          <div className="mt-12 flex gap-4 pointer-events-none select-none">
            {['🌸', '🌼', '🌺', '🌷', '🌻'].map((p, i) => (
              <motion.span
                key={i}
                className="text-2xl opacity-40"
                animate={{ y: [0, -8, 0], rotate: [0, 10, -10, 0] }}
                transition={{ duration: 3 + i * 0.5, repeat: Infinity, delay: i * 0.35, ease: 'easeInOut' }}
              >
                {p}
              </motion.span>
            ))}
          </div>
        </div>

        {/* Right — live demo garden */}
        <div className="hidden lg:flex flex-1 items-end justify-center relative h-[480px]">
          <div className="absolute inset-0 bg-radial-glow pointer-events-none" />

          {DEMO_FLOWERS.map((f, i) => (
            <motion.div
              key={f.userId}
              className="relative z-10"
              style={{
                marginBottom: [0, 60, 20][i],
                marginRight:  i < 2 ? -24 : 0,
              }}
              initial={{ opacity: 0, y: 40 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ delay: 1.2 + i * 0.2, type: 'spring', stiffness: 120 }}
            >
              <FlowerSprite
                color={f.flowerColor}
                stage={f.stage}
                userId={f.userId}
                isSelected={false}
                isHidden={false}
                onClick={() => {}}
                label=""
                showLabel={false}
                phaseOffset={f.phase}
              />
            </motion.div>
          ))}

          <motion.div
            className="absolute top-16 right-8 bg-[--paper]/90 backdrop-blur-sm rounded-full px-3.5 py-2 text-xs font-semibold text-[--rose] border border-[--rose]/20 shadow-sm"
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ delay: 1.9, type: 'spring' }}
          >
            🌸 Most Loved
          </motion.div>
          <motion.div
            className="absolute top-32 right-2 bg-[--paper]/90 backdrop-blur-sm rounded-full px-3.5 py-2 text-xs font-semibold text-[--sage] border border-[--sage]/20 shadow-sm"
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ delay: 2.3, type: 'spring' }}
          >
            🌱 New Bloom
          </motion.div>
        </div>
      </section>

      {/* How it works */}
      <section className="relative z-10 px-8 py-24 bg-[--paper]">
        <h2 className="font-[family-name:var(--font-playfair)] text-4xl font-bold text-[--forest] text-center mb-4">
          How it works
        </h2>
        <p className="text-center text-[--forest]/50 mb-16 text-base max-w-md mx-auto">
          Three simple steps to leave a permanent piece of yourself behind.
        </p>
        <div className="max-w-3xl mx-auto flex flex-col sm:flex-row gap-8 relative">
          <div className="hidden sm:block absolute top-8 left-[16%] right-[16%] border-t-2 border-dashed border-[--mist]" />
          {HOW_IT_WORKS.map((item, i) => (
            <motion.div
              key={item.step}
              className="flex-1 flex flex-col items-center text-center relative z-10"
              initial={{ opacity: 0, y: 20 }}
              whileInView={{ opacity: 1, y: 0 }}
              viewport={{ once: true }}
              transition={{ delay: i * 0.15 }}
            >
              <div className="w-16 h-16 rounded-full bg-[--cream] border-2 border-[--mist] flex items-center justify-center text-2xl mb-4">
                {item.icon}
              </div>
              <p className="text-[10px] font-bold text-[--sage] tracking-[0.2em] uppercase mb-2">{item.step}</p>
              <h3 className="font-[family-name:var(--font-playfair)] text-lg font-semibold text-[--forest] mb-2">{item.title}</h3>
              <p className="text-sm text-[--forest]/55 leading-relaxed">{item.desc}</p>
            </motion.div>
          ))}
        </div>
      </section>

      {/* Theme previews */}
      <section className="relative z-10 px-8 py-24">
        <h2 className="font-[family-name:var(--font-playfair)] text-4xl font-bold text-[--forest] text-center mb-3">
          Four seasons, one garden
        </h2>
        <p className="text-center text-[--forest]/50 mb-14 text-base">
          Every section chooses its own atmosphere.
        </p>
        <div className="max-w-3xl mx-auto grid grid-cols-2 sm:grid-cols-4 gap-4">
          {THEME_CARDS.map((t, i) => (
            <motion.div
              key={t.name}
              className="rounded-3xl overflow-hidden aspect-[4/5] flex flex-col items-center justify-end pb-5 gap-2"
              style={{ background: `linear-gradient(175deg, ${t.sky} 0%, ${t.ground} 100%)` }}
              initial={{ opacity: 0, scale: 0.92 }}
              whileInView={{ opacity: 1, scale: 1 }}
              viewport={{ once: true }}
              transition={{ delay: i * 0.1 }}
            >
              <div className="pointer-events-none">
                <FlowerSprite
                  color={t.color}
                  stage={2}
                  userId={`theme-${t.name}`}
                  isSelected={false}
                  isHidden={false}
                  onClick={() => {}}
                  label=""
                  showLabel={false}
                  phaseOffset={i * 0.7}
                />
              </div>
              <p className="text-white font-semibold text-sm tracking-wide drop-shadow-md">
                {t.icon} {t.name}
              </p>
            </motion.div>
          ))}
        </div>
      </section>

      {/* Footer */}
      <footer className="relative z-10 py-12 text-center border-t border-[--mist]">
        <p className="font-[family-name:var(--font-playfair)] text-[--forest]/40 text-sm">
          Garden of Words — Made with ❤️ for graduates
        </p>
      </footer>
    </main>
  );
}
```

- [ ] **Step 2: Verify TypeScript**

```bash
cd frontend && npx tsc --noEmit 2>&1 | grep "page.tsx"
```
Expected: no errors.

- [ ] **Step 3: Commit**

```bash
git add frontend/app/page.tsx
git commit -m "design: redesign landing page — asymmetric hero, demo flowers, theme previews"
```

---

## Task 6: Login Page — Botanical Split Layout

**Files:**
- Modify: `frontend/app/(auth)/login/page.tsx`

- [ ] **Step 1: Replace login/page.tsx**

```tsx
// frontend/app/(auth)/login/page.tsx
'use client';
import { useState } from 'react';
import { motion } from 'framer-motion';
import { useRouter } from 'next/navigation';
import Link from 'next/link';
import toast from 'react-hot-toast';
import api from '@/lib/api';
import { useAuthStore } from '@/store/auth.store';
import { Input } from '@/components/ui/Input';
import { Button } from '@/components/ui/Button';

function LoginIllustration() {
  return (
    <svg width="180" height="280" viewBox="0 0 180 280" fill="none" xmlns="http://www.w3.org/2000/svg">
      {/* Stem */}
      <path d="M90 260 C88 220 90 180 90 140" stroke="#5a8c6a" strokeWidth="5" strokeLinecap="round"/>
      {/* Left leaf */}
      <ellipse cx="72" cy="210" rx="20" ry="8" fill="#5a8c6a" fillOpacity="0.7"
        transform="rotate(-40 72 210)"/>
      {/* Right leaf */}
      <ellipse cx="108" cy="190" rx="18" ry="7" fill="#5a8c6a" fillOpacity="0.5"
        transform="rotate(35 108 190)"/>
      {/* 8 petals */}
      {Array.from({ length: 8 }, (_, i) => {
        const a = (i / 8) * Math.PI * 2 - Math.PI / 2;
        const px = 90 + Math.cos(a) * 28;
        const py = 140 + Math.sin(a) * 28;
        return (
          <ellipse
            key={i}
            cx={px} cy={py}
            rx="13" ry="22"
            fill="#c85a6e"
            fillOpacity="0.85"
            transform={`rotate(${(a * 180) / Math.PI + 90} ${px} ${py})`}
          />
        );
      })}
      {/* Center */}
      <circle cx="90" cy="140" r="13" fill="#fffbf2"/>
      <circle cx="90" cy="140" r="7" fill="#e8a23c" fillOpacity="0.6"/>
      {/* Ground dots */}
      {[68, 83, 98, 113].map((x, i) => (
        <circle key={i} cx={x} cy={270} r={3.5 - i * 0.3} fill="#5a8c6a" fillOpacity="0.3"/>
      ))}
    </svg>
  );
}

export default function LoginPage() {
  const router   = useRouter();
  const setAuth  = useAuthStore(s => s.setAuth);
  const [email, setEmail]       = useState('');
  const [password, setPassword] = useState('');
  const [loading, setLoading]   = useState(false);
  const [shake, setShake]       = useState(false);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setLoading(true);
    try {
      const res = await api.post('/api/auth/login', { email, password });
      const { token, user } = res.data.data as {
        token: string;
        user: { id: string; name: string; email: string; role: 'STUDENT' | 'ADMIN'; sectionId: string | null; flowerColor: string };
      };
      setAuth(token, user);
      toast.success(`Welcome back, ${user.name}!`);
      router.push(user.role === 'ADMIN' ? '/admin' : `/garden/${user.sectionId}`);
    } catch {
      setShake(true);
      setTimeout(() => setShake(false), 600);
      toast.error('Invalid email or password');
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="min-h-screen flex">
      {/* Left illustration panel */}
      <div className="hidden lg:flex w-[40%] bg-[--forest] flex-col items-center justify-center gap-8 px-12 relative overflow-hidden">
        <div className="grain-overlay opacity-[0.02]" />
        {/* Scattered petal silhouettes */}
        {['🌸', '🌺', '🌼'].map((p, i) => (
          <span key={i} className="absolute text-white/5 text-6xl select-none pointer-events-none"
            style={{ top: `${20 + i * 25}%`, left: `${10 + i * 30}%`, transform: `rotate(${i * 30}deg)` }}>
            {p}
          </span>
        ))}
        <LoginIllustration />
        <p className="font-[family-name:var(--font-playfair)] text-[--cream]/70 text-center text-lg leading-relaxed italic max-w-[200px]">
          "Your garden remembers everything."
        </p>
      </div>

      {/* Right form panel */}
      <div className="flex-1 flex items-center justify-center px-6 py-12 bg-[--cream]">
        <motion.div
          className="w-full max-w-sm"
          animate={shake ? { x: [-10, 10, -8, 8, -4, 4, 0] } : { x: 0 }}
          transition={{ duration: 0.45 }}
        >
          <Link href="/" className="inline-flex items-center gap-2 text-sm text-[--forest]/50 hover:text-[--forest] transition mb-10">
            ← Back
          </Link>

          <div className="mb-8">
            <h1 className="font-[family-name:var(--font-playfair)] text-4xl font-bold text-[--forest] mb-2">
              Welcome back
            </h1>
            <p className="text-[--forest]/50 text-base">Your flowers missed you.</p>
          </div>

          <form onSubmit={handleSubmit} className="space-y-4">
            <Input
              label="Email"
              type="email"
              value={email}
              onChange={e => setEmail(e.target.value)}
              placeholder="you@example.com"
              required
            />
            <Input
              label="Password"
              type="password"
              value={password}
              onChange={e => setPassword(e.target.value)}
              placeholder="••••••••"
              required
            />
            <Button type="submit" disabled={loading} className="w-full mt-2" size="lg">
              {loading ? 'Signing in...' : 'Sign In'}
            </Button>
          </form>

          <p className="text-center text-sm text-[--forest]/50 mt-8">
            No account?{' '}
            <Link href="/register" className="text-[--rose] hover:underline font-semibold">
              Create one free
            </Link>
          </p>
        </motion.div>
      </div>
    </div>
  );
}
```

- [ ] **Step 2: Verify TypeScript**

```bash
cd frontend && npx tsc --noEmit 2>&1 | grep "login"
```
Expected: no errors.

- [ ] **Step 3: Commit**

```bash
git add "frontend/app/(auth)/login/page.tsx"
git commit -m "design: redesign login page with botanical split layout"
```

---

## Task 7: Register Page — Botanical Split Layout

**Files:**
- Modify: `frontend/app/(auth)/register/page.tsx`

- [ ] **Step 1: Replace register/page.tsx**

```tsx
// frontend/app/(auth)/register/page.tsx
'use client';
import { useState } from 'react';
import { motion } from 'framer-motion';
import { useRouter } from 'next/navigation';
import Link from 'next/link';
import toast from 'react-hot-toast';
import api from '@/lib/api';
import { useAuthStore } from '@/store/auth.store';
import { Input } from '@/components/ui/Input';
import { Button } from '@/components/ui/Button';

function RegisterIllustration() {
  const flowers = [
    { x: 55,  color: '#c85a6e' },
    { x: 95,  color: '#a78bfa' },
    { x: 135, color: '#e8a23c' },
  ];
  return (
    <svg width="200" height="200" viewBox="0 0 200 200" fill="none" xmlns="http://www.w3.org/2000/svg">
      {/* Ground strip */}
      <rect x="20" y="175" width="160" height="10" rx="5" fill="#5a8c6a" fillOpacity="0.25"/>
      {flowers.map((f, i) => (
        <g key={i}>
          {/* Stem */}
          <line x1={f.x} y1={175} x2={f.x} y2={110 + i * 12}
            stroke="#5a8c6a" strokeWidth="3.5" strokeLinecap="round"/>
          {/* Left bud petal */}
          <ellipse
            cx={f.x - 10} cy={108 + i * 12}
            rx="9" ry="6"
            fill={f.color} fillOpacity="0.85"
            transform={`rotate(-45 ${f.x - 10} ${108 + i * 12})`}
          />
          {/* Right bud petal */}
          <ellipse
            cx={f.x + 10} cy={108 + i * 12}
            rx="9" ry="6"
            fill={f.color} fillOpacity="0.85"
            transform={`rotate(45 ${f.x + 10} ${108 + i * 12})`}
          />
          {/* Center */}
          <circle cx={f.x} cy={103 + i * 12} r="5" fill="white" fillOpacity="0.9"/>
        </g>
      ))}
    </svg>
  );
}

function PasswordStrength({ password }: { password: string }) {
  const strength = [
    password.length >= 8,
    /[A-Z]/.test(password),
    /[0-9]/.test(password),
    /[^A-Za-z0-9]/.test(password),
  ].filter(Boolean).length;

  const colors = ['bg-red-400', 'bg-orange-400', 'bg-yellow-400', 'bg-[--sage]'];
  const labels = ['Weak', 'Fair', 'Good', 'Strong'];

  if (!password) return null;
  return (
    <div className="flex items-center gap-2 mt-1.5">
      {[0, 1, 2, 3].map(i => (
        <div key={i} className={`h-1 flex-1 rounded-full transition-all ${i < strength ? colors[strength - 1] : 'bg-[--mist]'}`} />
      ))}
      <span className="text-xs text-[--forest]/50 w-10 text-right">{labels[strength - 1] ?? ''}</span>
    </div>
  );
}

export default function RegisterPage() {
  const router  = useRouter();
  const setAuth = useAuthStore(s => s.setAuth);
  const [form, setForm] = useState({ name: '', email: '', password: '', confirm: '', sectionCode: '' });
  const [errors, setErrors] = useState<Record<string, string>>({});
  const [loading, setLoading] = useState(false);

  const set = (k: string) => (e: React.ChangeEvent<HTMLInputElement>) =>
    setForm(f => ({ ...f, [k]: e.target.value }));

  const validate = () => {
    const e: Record<string, string> = {};
    if (!form.name.trim() || form.name.length < 2) e['name'] = 'Name must be at least 2 characters';
    if (!/\S+@\S+\.\S+/.test(form.email)) e['email'] = 'Valid email required';
    if (form.password.length < 8) e['password'] = 'At least 8 characters';
    if (form.password !== form.confirm) e['confirm'] = 'Passwords do not match';
    if (!form.sectionCode.trim()) e['sectionCode'] = 'Section code required';
    setErrors(e);
    return Object.keys(e).length === 0;
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!validate()) return;
    setLoading(true);
    try {
      const res = await api.post('/api/auth/register', {
        name: form.name, email: form.email, password: form.password, sectionCode: form.sectionCode,
      });
      const { token, user } = res.data.data as {
        token: string;
        user: { id: string; name: string; email: string; role: 'STUDENT' | 'ADMIN'; sectionId: string | null; flowerColor: string };
      };
      setAuth(token, user);
      toast.success('Welcome to the garden!');
      router.push(`/garden/${user.sectionId}`);
    } catch (err: unknown) {
      const msg = (err as { response?: { data?: { error?: string } } })?.response?.data?.error || 'Registration failed';
      toast.error(msg);
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="min-h-screen flex">
      {/* Left illustration panel */}
      <div className="hidden lg:flex w-[40%] bg-[--forest] flex-col items-center justify-center gap-8 px-12 relative overflow-hidden">
        <div className="grain-overlay opacity-[0.02]" />
        {['🌿', '🍃', '🌱'].map((p, i) => (
          <span key={i} className="absolute text-white/5 text-6xl select-none pointer-events-none"
            style={{ top: `${15 + i * 28}%`, left: `${8 + i * 25}%`, transform: `rotate(${i * 20 - 10}deg)` }}>
            {p}
          </span>
        ))}
        <RegisterIllustration />
        <p className="font-[family-name:var(--font-playfair)] text-[--cream]/70 text-center text-lg leading-relaxed italic max-w-[210px]">
          "Every great garden starts with one seed."
        </p>
      </div>

      {/* Right form panel */}
      <div className="flex-1 flex items-center justify-center px-6 py-12 bg-[--cream] overflow-y-auto">
        <motion.div
          className="w-full max-w-sm"
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
        >
          <Link href="/" className="inline-flex items-center gap-2 text-sm text-[--forest]/50 hover:text-[--forest] transition mb-10">
            ← Back
          </Link>

          <div className="mb-8">
            <h1 className="font-[family-name:var(--font-playfair)] text-4xl font-bold text-[--forest] mb-2">
              Plant your seed
            </h1>
            <p className="text-[--forest]/50 text-base">Join your class garden today.</p>
          </div>

          <form onSubmit={handleSubmit} className="space-y-4">
            <Input label="Full Name"    type="text"     value={form.name}        onChange={set('name')}        error={errors['name']}        placeholder="Jane Doe" required />
            <Input label="Email"        type="email"    value={form.email}       onChange={set('email')}       error={errors['email']}       placeholder="you@example.com" required />
            <div>
              <Input label="Password"   type="password" value={form.password}    onChange={set('password')}    error={errors['password']}    placeholder="••••••••" required />
              <PasswordStrength password={form.password} />
            </div>
            <Input label="Confirm"      type="password" value={form.confirm}     onChange={set('confirm')}     error={errors['confirm']}     placeholder="••••••••" required />
            <div>
              <Input
                label="Section Code"
                type="text"
                value={form.sectionCode}
                onChange={e => setForm(f => ({ ...f, sectionCode: e.target.value.toUpperCase() }))}
                error={errors['sectionCode']}
                placeholder="e.g. CSE25A"
                required
                className="font-mono tracking-widest"
              />
              <p className="text-xs text-[--forest]/40 mt-1 pl-1">Ask your teacher for the code</p>
            </div>
            <Button type="submit" disabled={loading} className="w-full mt-2" size="lg">
              {loading ? 'Creating...' : 'Create Account'}
            </Button>
          </form>

          <p className="text-center text-sm text-[--forest]/50 mt-8">
            Already have an account?{' '}
            <Link href="/login" className="text-[--rose] hover:underline font-semibold">Sign in</Link>
          </p>
        </motion.div>
      </div>
    </div>
  );
}
```

- [ ] **Step 2: Verify TypeScript**

```bash
cd frontend && npx tsc --noEmit 2>&1 | grep "register"
```
Expected: no errors.

- [ ] **Step 3: Commit**

```bash
git add "frontend/app/(auth)/register/page.tsx"
git commit -m "design: redesign register page with botanical split layout and seedling illustration"
```

---

## Task 8: CloudsAnimation — Pure CSS Rebuild

**Files:**
- Modify: `frontend/components/garden/CloudsAnimation.tsx`

- [ ] **Step 1: Replace CloudsAnimation.tsx**

```tsx
// frontend/components/garden/CloudsAnimation.tsx
const CLOUDS = [
  { id: 1,  top: '3%',  duration: 80,  delay: 0,    opacity: 0.70, scale: 1.0 },
  { id: 2,  top: '12%', duration: 95,  delay: -15,  opacity: 0.55, scale: 0.8 },
  { id: 3,  top: '6%',  duration: 70,  delay: -30,  opacity: 0.65, scale: 1.1 },
  { id: 4,  top: '20%', duration: 110, delay: -45,  opacity: 0.45, scale: 0.7 },
  { id: 5,  top: '9%',  duration: 85,  delay: -8,   opacity: 0.60, scale: 0.9 },
  { id: 6,  top: '17%', duration: 100, delay: -55,  opacity: 0.50, scale: 1.2 },
  { id: 7,  top: '4%',  duration: 75,  delay: -22,  opacity: 0.70, scale: 0.85 },
  { id: 8,  top: '25%', duration: 120, delay: -38,  opacity: 0.40, scale: 0.75 },
  { id: 9,  top: '14%', duration: 90,  delay: -62,  opacity: 0.58, scale: 1.0 },
  { id: 10, top: '22%', duration: 105, delay: -10,  opacity: 0.48, scale: 0.9 },
];

export function CloudsAnimation() {
  return (
    <div className="absolute top-0 left-0 w-full h-[42%] overflow-hidden pointer-events-none z-10">
      {CLOUDS.map(c => (
        <div
          key={c.id}
          className="absolute"
          style={{
            top: c.top,
            opacity: c.opacity,
            animation: `drift ${c.duration}s linear infinite`,
            animationDelay: `${c.delay}s`,
            transform: `scale(${c.scale})`,
          }}
        >
          <svg width="160" height="80" viewBox="0 0 120 60" fill="none">
            <ellipse cx="28" cy="34" rx="24" ry="18" fill="white" fillOpacity="0.9"/>
            <ellipse cx="60" cy="26" rx="34" ry="24" fill="white" fillOpacity="0.9"/>
            <ellipse cx="92" cy="32" rx="28" ry="19" fill="white" fillOpacity="0.9"/>
          </svg>
        </div>
      ))}
    </div>
  );
}
```

- [ ] **Step 2: Verify zero JS animation loop**

Check that `CloudsAnimation.tsx` no longer contains `requestAnimationFrame` or `setState`:
```bash
grep -n "requestAnimationFrame\|setState\|useState" frontend/components/garden/CloudsAnimation.tsx
```
Expected: no matches.

- [ ] **Step 3: Commit**

```bash
git add frontend/components/garden/CloudsAnimation.tsx
git commit -m "perf(garden): replace CloudsAnimation setState loop with pure CSS drift keyframes"
```

---

## Task 9: GardenScene + FlowerMesh — 3D Selected Glow

**Files:**
- Modify: `frontend/components/garden/GardenScene.tsx`
- Modify: `frontend/components/garden/FlowerMesh.tsx`

- [ ] **Step 1: Replace GardenScene.tsx**

```tsx
// frontend/components/garden/GardenScene.tsx
'use client';
import { useState, useCallback } from 'react';
import { Canvas } from '@react-three/fiber';
import { OrbitControls, Sky } from '@react-three/drei';
import { FlowerMesh } from './FlowerMesh';
import { Particles } from './Particles';
import { FlowerData, Theme } from '@/store/garden.store';

const THEME_CONFIG: Record<Theme, { sky: string; ground: string; fog: string }> = {
  SPRING:  { sky: '#87ceeb', ground: '#4a7c59', fog: '#c8e6c9' },
  FANTASY: { sky: '#2d1b69', ground: '#1a3a2a', fog: '#3d2b7a' },
  NIGHT:   { sky: '#0a0a1a', ground: '#1a1a2e', fog: '#0f0f2e' },
  AUTUMN:  { sky: '#c2714f', ground: '#8b5e3c', fog: '#d4896a' },
};

interface Props {
  flowers:        FlowerData[];
  theme:          Theme;
  onSelect:       (userId: string) => void;
  selectedUserId: string | null;
}

function flowerPosition(index: number, total: number): [number, number, number] {
  if (total <= 1) return [0, 0, 0];
  const rings     = Math.ceil(Math.sqrt(total));
  const ring      = Math.floor(index / rings);
  const idxInRing = index % rings;
  const radius    = 3 + ring * 3.5;
  const angle     = (idxInRing / rings) * Math.PI * 2 + ring * 0.5;
  return [Math.cos(angle) * radius, 0, Math.sin(angle) * radius];
}

export function GardenScene({ flowers, theme, onSelect, selectedUserId }: Props) {
  const [hovered, setHovered] = useState<string | null>(null);
  const cfg = THEME_CONFIG[theme];

  const handleHover = useCallback((userId: string, v: boolean) => {
    setHovered(v ? userId : null);
  }, []);

  return (
    <Canvas shadows camera={{ position: [0, 8, 18], fov: 55 }} style={{ width: '100%', height: '100%' }}>
      <fog attach="fog" args={[cfg.fog, 20, 60]} />
      <color attach="background" args={[cfg.sky]} />

      <ambientLight intensity={0.6} />
      <directionalLight position={[10, 20, 10]} intensity={1.2} castShadow shadow-mapSize={[2048, 2048]} />

      <mesh rotation={[-Math.PI / 2, 0, 0]} receiveShadow>
        <planeGeometry args={[80, 80]} />
        <meshStandardMaterial color={cfg.ground} roughness={0.9} />
      </mesh>

      {flowers.map((flower, i) => (
        <FlowerMesh
          key={flower.userId}
          flower={flower}
          position={flowerPosition(i, flowers.length)}
          onClick={() => onSelect(flower.userId)}
          hovered={hovered === flower.userId}
          selected={selectedUserId === flower.userId}
          onHover={(v) => handleHover(flower.userId, v)}
        />
      ))}

      <Particles theme={theme} />

      <Sky
        sunPosition={theme === 'NIGHT' ? [0, -1, 0] : [1, 0.5, 0]}
        turbidity={theme === 'NIGHT' ? 0 : 8}
        rayleigh={theme === 'FANTASY' ? 4 : 2}
      />

      <OrbitControls
        minDistance={5}
        maxDistance={40}
        maxPolarAngle={Math.PI / 2.1}
        enablePan={false}
        dampingFactor={0.1}
        enableDamping
      />
    </Canvas>
  );
}
```

- [ ] **Step 2: Replace FlowerMesh.tsx**

```tsx
// frontend/components/garden/FlowerMesh.tsx
'use client';
import { useRef, useMemo } from 'react';
import { useFrame } from '@react-three/fiber';
import { Html } from '@react-three/drei';
import * as THREE from 'three';
import { FlowerData } from '@/store/garden.store';
import { hashNumber } from '@/lib/utils';

interface Props {
  flower:   FlowerData;
  position: [number, number, number];
  onClick:  () => void;
  hovered:  boolean;
  selected: boolean;
  onHover:  (v: boolean) => void;
}

function getGrowthStage(count: number): 0 | 1 | 2 | 3 {
  if (count >= 20) return 3;
  if (count >= 10) return 2;
  if (count >= 5)  return 1;
  return 0;
}

export function FlowerMesh({ flower, position, onClick, hovered, selected, onHover }: Props) {
  const groupRef  = useRef<THREE.Group>(null);
  const petalRefs = useRef<THREE.Mesh[]>([]);

  const phase      = useMemo(() => (hashNumber(flower.userId) % 1000) / 1000 * Math.PI * 2, [flower.userId]);
  const stage      = getGrowthStage(flower.messageCount);
  const color      = new THREE.Color(flower.flowerColor);
  const center     = new THREE.Color(flower.flowerColor).lerp(new THREE.Color('#ffffff'), 0.4);
  const stemHeight = 1.2 + stage * 0.4;
  const petalCount = 5 + stage;
  const petalScale = 0.18 + stage * 0.06;
  const targetScale = selected ? 1.4 : hovered ? 1.1 : 1.0;

  useFrame(({ clock }) => {
    if (!groupRef.current) return;
    const t = clock.getElapsedTime();
    groupRef.current.rotation.z = Math.sin(t * 0.6 + phase) * 0.04;
    groupRef.current.scale.lerp(new THREE.Vector3(targetScale, targetScale, targetScale), 0.1);

    if (stage === 3) {
      petalRefs.current.forEach((p, i) => {
        if (p) p.rotation.y = t * 0.3 + (i / petalCount) * Math.PI * 2;
      });
    }
  });

  const petals = useMemo(() => {
    const arr = [];
    for (let i = 0; i < petalCount; i++) {
      const angle = (i / petalCount) * Math.PI * 2;
      const r = petalScale * 2.2;
      arr.push({
        key: i,
        pos: [Math.cos(angle) * r, stemHeight + 0.05, Math.sin(angle) * r] as [number, number, number],
      });
    }
    if (stage >= 1) {
      for (let i = 0; i < petalCount; i++) {
        const angle = (i / petalCount) * Math.PI * 2 + Math.PI / petalCount;
        const r = petalScale * 1.4;
        arr.push({
          key: petalCount + i,
          pos: [Math.cos(angle) * r, stemHeight + 0.02, Math.sin(angle) * r] as [number, number, number],
        });
      }
    }
    return arr;
  }, [stage, petalCount, petalScale, stemHeight]);

  return (
    <group
      ref={groupRef}
      position={position}
      onClick={(e) => { e.stopPropagation(); onClick(); }}
      onPointerOver={() => onHover(true)}
      onPointerOut={() => onHover(false)}
    >
      <mesh position={[0, stemHeight / 2, 0]} castShadow>
        <cylinderGeometry args={[0.04, 0.06, stemHeight, 8]} />
        <meshStandardMaterial color="#4a7c59" roughness={0.8} />
      </mesh>

      {petals.map(({ key, pos }) => (
        <mesh
          key={key}
          ref={(el) => { if (el) petalRefs.current[key] = el; }}
          position={pos}
          rotation={[Math.PI / 5, 0, 0]}
          castShadow
        >
          <sphereGeometry args={[petalScale, 8, 6]} />
          <meshStandardMaterial
            color={color}
            roughness={0.4}
            transparent
            opacity={0.92}
            emissive={selected ? color : undefined}
            emissiveIntensity={selected ? 0.3 : 0}
          />
        </mesh>
      ))}

      <mesh position={[0, stemHeight, 0]} castShadow>
        <sphereGeometry args={[petalScale * 0.8, 12, 10]} />
        <meshStandardMaterial
          color={center}
          roughness={0.2}
          emissive={stage >= 2 || selected ? center : undefined}
          emissiveIntensity={selected ? 0.8 : stage >= 2 ? 0.4 : 0}
        />
      </mesh>

      {(hovered || selected) && (
        <Html position={[0, stemHeight + 0.7, 0]} center>
          <div className="bg-white/90 backdrop-blur-sm rounded-full px-3 py-1 text-xs font-medium text-[--forest] shadow-md whitespace-nowrap border border-[--mist]">
            {flower.name}
          </div>
        </Html>
      )}
    </group>
  );
}
```

- [ ] **Step 3: Verify TypeScript**

```bash
cd frontend && npx tsc --noEmit 2>&1 | grep -E "GardenScene|FlowerMesh"
```
Expected: no errors.

- [ ] **Step 4: Commit**

```bash
git add frontend/components/garden/GardenScene.tsx frontend/components/garden/FlowerMesh.tsx
git commit -m "feat(3d): add selectedUserId to GardenScene, glow + scale on selected FlowerMesh"
```

---

## Task 10: GardenCanvas — Sun Easter Egg + Visual Polish

**Files:**
- Modify: `frontend/components/garden/GardenCanvas.tsx`

- [ ] **Step 1: Replace GardenCanvas.tsx**

```tsx
// frontend/components/garden/GardenCanvas.tsx
'use client';
import { useState, useCallback, useEffect, useRef, useMemo } from 'react';
import { FlowerData, Theme } from '@/store/garden.store';
import { CloudsAnimation } from './CloudsAnimation';
import { FlowerSprite } from './FlowerSprite';
import { hashNumber } from '@/lib/utils';

const THEME_SKY: Record<Theme, { sky: string; skyEnd: string; ground: string; hill: string; hill2: string }> = {
  SPRING:  { sky: '#6ab8e0', skyEnd: '#b8e4f9', ground: '#5a9e3a', hill: '#4a8a2e', hill2: '#3d7524' },
  FANTASY: { sky: '#1e0f52', skyEnd: '#3a2070', ground: '#1a3a2a', hill: '#122a1e', hill2: '#0d2018' },
  NIGHT:   { sky: '#04040e', skyEnd: '#0d0d28', ground: '#1a2a1a', hill: '#0f1f0f', hill2: '#0a160a' },
  AUTUMN:  { sky: '#b85e3a', skyEnd: '#e8856a', ground: '#8b5e3c', hill: '#7a4e2c', hill2: '#6a3e1c' },
};

function getFlowerLayout(flowers: FlowerData[], viewH: number) {
  const SPACING = 180;
  const grassTop = viewH * 0.62;
  return flowers.map((f, i) => {
    const hashX = (hashNumber(f.userId + 'x') % 80) - 40;
    const hashY = (hashNumber(f.userId + 'y') % 60);
    return { x: i * SPACING + 80 + hashX, y: grassTop - 20 - hashY };
  });
}

function growthStage(count: number): 0 | 1 | 2 | 3 {
  if (count >= 20) return 3;
  if (count >= 10) return 2;
  if (count >= 5)  return 1;
  return 0;
}

interface Props {
  flowers:        FlowerData[];
  theme:          Theme;
  onSelect:       (userId: string) => void;
  selectedUserId: string | null;
}

export function GardenCanvas({ flowers, theme, onSelect, selectedUserId }: Props) {
  const containerRef = useRef<HTMLDivElement>(null);
  const sunHoverTimer = useRef<ReturnType<typeof setTimeout> | null>(null);

  const [offset, setOffset]           = useState(0);
  const [scrollSpeed, setScrollSpeed] = useState(0);
  const [preZoomOffset, setPreZoomOffset] = useState(0);
  const [sunBlinking, setSunBlinking] = useState(false);

  const isViewing = selectedUserId !== null;
  const cfg = THEME_SKY[theme];

  const viewW = typeof window !== 'undefined' ? window.innerWidth  : 1440;
  const viewH = typeof window !== 'undefined' ? window.innerHeight : 900;

  const positions = useMemo(() => getFlowerLayout(flowers, viewH), [flowers, viewH]);
  const canvasW   = useMemo(() => Math.max(flowers.length * 180 + 300, viewW * 1.5), [flowers.length, viewW]);
  const minOffset = -(canvasW - viewW);

  useEffect(() => {
    if (isViewing || scrollSpeed === 0) return;
    let raf: number;
    const tick = () => {
      setOffset(prev => Math.min(0, Math.max(minOffset, prev + scrollSpeed)));
      raf = requestAnimationFrame(tick);
    };
    raf = requestAnimationFrame(tick);
    return () => cancelAnimationFrame(raf);
  }, [scrollSpeed, isViewing, minOffset]);

  const handleMouseMove = useCallback((e: React.MouseEvent) => {
    if (isViewing) { setScrollSpeed(0); return; }
    const edge  = 200;
    const distL = e.clientX;
    const distR = viewW - e.clientX;
    if (distL < edge)      setScrollSpeed( 8 * (1 - distL / edge));
    else if (distR < edge) setScrollSpeed(-8 * (1 - distR / edge));
    else                   setScrollSpeed(0);
  }, [isViewing, viewW]);

  const handleClick = useCallback((userId: string) => {
    setPreZoomOffset(offset);
    onSelect(userId);
  }, [offset, onSelect]);

  useEffect(() => {
    if (!isViewing) setOffset(preZoomOffset);
  // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [isViewing]);

  const handleSunMouseEnter = () => {
    sunHoverTimer.current = setTimeout(() => setSunBlinking(true), 2000);
  };
  const handleSunMouseLeave = () => {
    if (sunHoverTimer.current) clearTimeout(sunHoverTimer.current);
    setSunBlinking(false);
  };

  const grassY = viewH * 0.62;

  return (
    <div
      ref={containerRef}
      className="fixed inset-0 overflow-hidden cursor-shovel select-none"
      onMouseMove={handleMouseMove}
      onMouseLeave={() => setScrollSpeed(0)}
    >
      {/* Sky gradient */}
      <div className="absolute inset-0" style={{
        background: `linear-gradient(to bottom, ${cfg.sky} 0%, ${cfg.skyEnd} 56%, ${cfg.hill} 62%, ${cfg.ground} 100%)`,
      }} />

      {/* Background hill layer */}
      <svg className="absolute w-full pointer-events-none" style={{ top: grassY - 80, height: 100 }}
        viewBox={`0 0 ${viewW} 100`} preserveAspectRatio="none">
        <path
          d={`M0 100 Q${viewW*0.12} 20 ${viewW*0.25} 55 Q${viewW*0.38} 85 ${viewW*0.5} 35 Q${viewW*0.62} 5 ${viewW*0.75} 45 Q${viewW*0.88} 75 ${viewW} 100 Z`}
          fill={cfg.hill2}
        />
      </svg>

      {/* Foreground hill layer */}
      <svg className="absolute w-full pointer-events-none" style={{ top: grassY - 55, height: 75 }}
        viewBox={`0 0 ${viewW} 80`} preserveAspectRatio="none">
        <path
          d={`M0 80 Q${viewW*0.15} 10 ${viewW*0.3} 45 Q${viewW*0.45} 75 ${viewW*0.6} 30 Q${viewW*0.75} 0 ${viewW*0.9} 40 Q${viewW} 60 ${viewW} 80 Z`}
          fill={cfg.hill}
        />
      </svg>

      <CloudsAnimation />

      {/* Sun with easter egg */}
      <div
        className={`absolute top-8 left-16 z-[5] cursor-pointer ${sunBlinking ? 'sun-blink' : ''}`}
        onMouseEnter={handleSunMouseEnter}
        onMouseLeave={handleSunMouseLeave}
      >
        <svg width="80" height="80" viewBox="0 0 80 80">
          {Array.from({ length: 8 }, (_, i) => {
            const a = (i / 8) * Math.PI * 2;
            return (
              <line key={i}
                x1={40 + Math.cos(a) * 28} y1={40 + Math.sin(a) * 28}
                x2={40 + Math.cos(a) * 36} y2={40 + Math.sin(a) * 36}
                stroke={theme === 'NIGHT' ? '#60a5fa' : '#fde047'} strokeWidth="3" strokeLinecap="round"
              />
            );
          })}
          <circle cx="40" cy="40" r="22" fill={theme === 'NIGHT' ? '#1e3a5f' : '#fde047'} />
          <circle cx="40" cy="40" r="20" fill={theme === 'NIGHT' ? '#2563eb' : '#fbbf24'} />
        </svg>
      </div>

      {/* Scrollable flower layer */}
      <div className="absolute bottom-0 w-full" style={{ height: viewH * 0.4 }}>
        {flowers.map((flower, i) => {
          const pos       = positions[i];
          if (!pos) return null;
          const isSelected = flower.userId === selectedUserId;
          const isOther    = selectedUserId !== null && !isSelected;

          const style: React.CSSProperties = isViewing && isSelected
            ? {
                position: 'absolute',
                left: viewW / 2 - 50,
                top: -(viewH * 0.15),
                transform: 'translate(-50%, -50%) scale(2.5)',
                zIndex: 50,
                transition: 'all 0.7s cubic-bezier(0.34,1.2,0.64,1)',
              }
            : isViewing && isOther
            ? {
                position: 'absolute',
                left: pos.x + preZoomOffset,
                top: pos.y - grassY + viewH * 0.4,
                transform: 'translate(-50%, -50%) scale(0.5)',
                opacity: 0,
                zIndex: 10,
                transition: 'all 0.5s ease',
              }
            : {
                position: 'absolute',
                left: pos.x + offset,
                top: pos.y - grassY + viewH * 0.4,
                transform: 'translate(-50%, -50%)',
                zIndex: 10,
              };

          return (
            <div key={flower.userId} style={style}>
              <FlowerSprite
                color={flower.flowerColor}
                stage={growthStage(flower.messageCount)}
                userId={flower.userId}
                isSelected={isSelected}
                isHidden={false}
                onClick={() => handleClick(flower.userId)}
                label={flower.name}
                showLabel={!isViewing}
                phaseOffset={(hashNumber(flower.userId) % 20) * 0.15}
              />
            </div>
          );
        })}
      </div>

      {/* Edge scroll chevrons */}
      {!isViewing && (
        <>
          <div className="absolute left-3 top-1/2 -translate-y-1/2 z-20 pointer-events-none">
            <svg width="24" height="48" viewBox="0 0 24 48" fill="white" opacity="0.35">
              <path d="M16 4 L4 24 L16 44" stroke="white" strokeWidth="3" strokeLinecap="round" strokeLinejoin="round" fill="none"/>
            </svg>
          </div>
          <div className="absolute right-3 top-1/2 -translate-y-1/2 z-20 pointer-events-none">
            <svg width="24" height="48" viewBox="0 0 24 48" fill="white" opacity="0.35">
              <path d="M8 4 L20 24 L8 44" stroke="white" strokeWidth="3" strokeLinecap="round" strokeLinejoin="round" fill="none"/>
            </svg>
          </div>
        </>
      )}
    </div>
  );
}
```

- [ ] **Step 2: Verify TypeScript**

```bash
cd frontend && npx tsc --noEmit 2>&1 | grep "GardenCanvas"
```
Expected: no errors.

- [ ] **Step 3: Commit**

```bash
git add frontend/components/garden/GardenCanvas.tsx
git commit -m "feat(garden): sun easter egg, dual-layer hills, SVG chevron scroll hints"
```

---

## Task 11: GardenHUD — Redesign + Search + 3D Toggle

**Files:**
- Modify: `frontend/components/garden/GardenHUD.tsx`

- [ ] **Step 1: Replace GardenHUD.tsx**

```tsx
// frontend/components/garden/GardenHUD.tsx
'use client';
import { useState } from 'react';
import { useRouter } from 'next/navigation';
import { useAuthStore } from '@/store/auth.store';
import { useGardenStore, Theme, ViewMode } from '@/store/garden.store';

const THEME_ACCENT: Record<Theme, string> = {
  SPRING:  '#e879a3',
  FANTASY: '#a78bfa',
  NIGHT:   '#60a5fa',
  AUTUMN:  '#f97316',
};

const THEME_ICON: Record<Theme, string> = {
  SPRING:  '🌸',
  FANTASY: '✨',
  NIGHT:   '🌙',
  AUTUMN:  '🍂',
};

interface Props {
  sectionName: string;
  memberCount: number;
  theme:       Theme;
  onSearch:    (q: string) => void;
}

export function GardenHUD({ sectionName, memberCount, theme, onSearch }: Props) {
  const router      = useRouter();
  const logout      = useAuthStore(s => s.logout);
  const user        = useAuthStore(s => s.user);
  const viewMode    = useGardenStore(s => s.viewMode);
  const setViewMode = useGardenStore(s => s.setViewMode);
  const [q, setQ]   = useState('');
  const [sound, setSound] = useState(false);
  const accent = THEME_ACCENT[theme];

  const handleLogout = () => { logout(); router.push('/login'); };
  const handleSearch = (v: string) => { setQ(v); onSearch(v); };
  const toggleView   = () => setViewMode(viewMode === '2d' ? '3d' : '2d');

  return (
    <>
      {/* Top-left: section info */}
      <div className="absolute top-4 left-4 z-30 bg-white/80 backdrop-blur-sm rounded-2xl px-4 py-2.5 shadow-sm border border-white/60">
        <p className="font-semibold text-[--forest] text-sm">
          {THEME_ICON[theme]} {sectionName}
        </p>
        <p className="text-xs text-[--forest]/50">{memberCount} members</p>
      </div>

      {/* Top-center: search */}
      <div className="absolute top-4 left-1/2 -translate-x-1/2 z-30">
        <input
          value={q}
          onChange={e => handleSearch(e.target.value)}
          placeholder="Search flowers..."
          className="bg-white/80 backdrop-blur-sm rounded-full px-4 py-2.5 text-sm outline-none shadow-sm border border-white/60 w-48 focus:w-64 transition-all text-[--forest] placeholder:text-[--forest]/40"
          style={{ '--tw-ring-color': accent } as React.CSSProperties}
        />
      </div>

      {/* Top-right: user avatar + logout */}
      <div className="absolute top-4 right-4 z-30 flex items-center gap-2">
        <div className="bg-white/80 backdrop-blur-sm rounded-full flex items-center gap-2 px-3 py-2 shadow-sm border border-white/60">
          <div
            className="w-5 h-5 rounded-full flex-shrink-0"
            style={{ background: user?.flowerColor ?? '#e879a3' }}
          />
          <span className="text-xs text-[--forest] font-medium">{user?.name}</span>
        </div>
        <button
          onClick={handleLogout}
          className="bg-white/80 backdrop-blur-sm rounded-full px-3 py-2 text-xs text-[--forest]/60 hover:text-[--forest] shadow-sm border border-white/60 transition-colors"
        >
          Logout
        </button>
      </div>

      {/* Bottom-left: sound */}
      <button
        onClick={() => setSound(s => !s)}
        className="absolute bottom-6 left-4 z-30 bg-white/80 backdrop-blur-sm rounded-full p-3 shadow-sm border border-white/60 text-lg transition-opacity hover:opacity-80"
        title="Toggle ambient sound"
      >
        {sound ? '🎵' : '🔇'}
      </button>

      {/* Bottom-right: 3D/2D toggle */}
      <button
        onClick={toggleView}
        className="absolute bottom-6 right-4 z-30 bg-white/80 backdrop-blur-sm rounded-full px-4 py-2.5 shadow-sm border border-white/60 text-xs font-semibold text-[--forest]/70 hover:text-[--forest] transition-all flex items-center gap-1.5"
        style={{ animation: 'btn-pulse 3s ease-in-out infinite' } as React.CSSProperties}
      >
        <span>{viewMode === '2d' ? '⬡' : '◻'}</span>
        <span>{viewMode === '2d' ? 'View in 3D' : 'Back to 2D'}</span>
      </button>
    </>
  );
}
```

- [ ] **Step 2: Verify TypeScript**

```bash
cd frontend && npx tsc --noEmit 2>&1 | grep "GardenHUD"
```
Expected: no errors.

- [ ] **Step 3: Commit**

```bash
git add frontend/components/garden/GardenHUD.tsx
git commit -m "feat(hud): redesign GardenHUD, wire search, add 3D/2D toggle button"
```

---

## Task 12: Garden Page — Wire Search + viewMode

**Files:**
- Modify: `frontend/app/(main)/garden/[sectionId]/page.tsx`

- [ ] **Step 1: Replace garden page**

```tsx
// frontend/app/(main)/garden/[sectionId]/page.tsx
'use client';
import { useEffect, useCallback, useMemo, useState } from 'react';
import { useParams, useRouter } from 'next/navigation';
import useSWR from 'swr';
import api from '@/lib/api';
import { useAuthStore } from '@/store/auth.store';
import { useGardenStore, FlowerData } from '@/store/garden.store';
import { GardenCanvas } from '@/components/garden/GardenCanvas';
import { GardenScene } from '@/components/garden/GardenScene';
import { GardenHUD } from '@/components/garden/GardenHUD';
import { FlowerModal } from '@/components/modal/FlowerModal';

const fetcher = (url: string) => api.get(url).then(r => r.data.data);

export default function GardenPage() {
  const params    = useParams();
  const router    = useRouter();
  const sectionId = params['sectionId'] as string;

  const user    = useAuthStore(s => s.user);
  const hydrate = useAuthStore(s => s.hydrate);

  const { flowers, sectionName, theme, setGarden, selectedUser, selectUser, viewMode } = useGardenStore();
  const [search, setSearch] = useState('');

  useEffect(() => { hydrate(); }, [hydrate]);

  useEffect(() => {
    if (!user && typeof window !== 'undefined') {
      if (!localStorage.getItem('gow_user')) router.push('/login');
    }
  }, [user, router]);

  const { data, isLoading } = useSWR(
    user ? `/api/garden/${sectionId}` : null,
    fetcher,
    { refreshInterval: 30000 }
  );

  useEffect(() => {
    if (data) setGarden(data as { flowers: FlowerData[]; section: { name: string; theme: 'SPRING' | 'FANTASY' | 'NIGHT' | 'AUTUMN' } | null });
  }, [data, setGarden]);

  const visibleFlowers = useMemo(
    () => search.trim()
      ? flowers.filter(f => f.name.toLowerCase().includes(search.toLowerCase()))
      : flowers,
    [flowers, search]
  );

  const selectedFlower = useMemo(
    () => flowers.find(f => f.userId === selectedUser) ?? null,
    [flowers, selectedUser]
  );

  const handleSelect = useCallback((userId: string) => selectUser(userId), [selectUser]);
  const handleClose  = useCallback(() => selectUser(null), [selectUser]);

  if (!user) return null;

  if (isLoading) {
    return (
      <div className="fixed inset-0 flex items-center justify-center bg-[--forest] flex-col gap-4">
        <svg className="animate-spin w-12 h-12" viewBox="0 0 50 50">
          <circle cx="25" cy="25" r="20" fill="none" stroke="#c85a6e" strokeWidth="4" strokeDasharray="80 20" />
        </svg>
        <p className="font-[family-name:var(--font-playfair)] text-[--cream]/60 text-base">Growing your garden...</p>
      </div>
    );
  }

  return (
    <div className="fixed inset-0 overflow-hidden">
      {viewMode === '2d' ? (
        <GardenCanvas
          flowers={visibleFlowers}
          theme={theme}
          onSelect={handleSelect}
          selectedUserId={selectedUser}
        />
      ) : (
        <GardenScene
          flowers={visibleFlowers}
          theme={theme}
          onSelect={handleSelect}
          selectedUserId={selectedUser}
        />
      )}

      <GardenHUD
        sectionName={sectionName}
        memberCount={flowers.length}
        theme={theme}
        onSearch={setSearch}
      />

      <FlowerModal flower={selectedFlower} onClose={handleClose} />
    </div>
  );
}
```

- [ ] **Step 2: Verify TypeScript**

```bash
cd frontend && npx tsc --noEmit 2>&1 | grep "garden/\[sectionId\]"
```
Expected: no errors.

- [ ] **Step 3: Commit**

```bash
git add "frontend/app/(main)/garden/[sectionId]/page.tsx"
git commit -m "feat(garden): wire search filter, 2D/3D viewMode toggle in garden page"
```

---

## Task 13: MessageCard Redesign

**Files:**
- Modify: `frontend/components/modal/MessageCard.tsx`

- [ ] **Step 1: Replace MessageCard.tsx**

```tsx
// frontend/components/modal/MessageCard.tsx
'use client';
import { useState } from 'react';
import { motion } from 'framer-motion';
import toast from 'react-hot-toast';
import api from '@/lib/api';
import { timeAgo } from '@/lib/utils';

interface Reaction { emoji: string; count: number }

interface Message {
  id:                     string;
  content:                string;
  is_anonymous:           number;
  is_featured:            number;
  time_capsule_unlock_at: string | null;
  created_at:             string;
  sender_name:            string | null;
  reactions:              Reaction[] | null;
  my_reaction:            string | null;
}

const EMOJIS = ['❤️', '🌟', '🎉'];

interface Props {
  msg:       Message;
  onReact:   () => void;
  accentColor: string;
}

export function MessageCard({ msg, onReact, accentColor }: Props) {
  const [loading, setLoading] = useState(false);
  const isLocked = msg.time_capsule_unlock_at && new Date(msg.time_capsule_unlock_at) > new Date();

  const handleReact = async (emoji: string) => {
    setLoading(true);
    try {
      await api.post(`/api/reactions/${msg.id}`, { emoji });
      onReact();
    } catch {
      toast.error('Could not save reaction');
    } finally {
      setLoading(false);
    }
  };

  if (isLocked) {
    return (
      <motion.div
        initial={{ opacity: 0, y: 8 }} animate={{ opacity: 1, y: 0 }}
        className="rounded-2xl border border-[--mist] bg-[--paper] p-4 flex items-center gap-3"
      >
        <div className="w-1 self-stretch rounded-full flex-shrink-0" style={{ background: accentColor + '60' }} />
        <span className="text-xl">🔒</span>
        <div>
          <p className="text-sm text-[--forest]/70 font-medium">Time Capsule</p>
          <p className="text-xs text-[--forest]/40">
            Unlocks {new Date(msg.time_capsule_unlock_at!).toLocaleDateString()}
          </p>
        </div>
      </motion.div>
    );
  }

  const reactionMap = Object.fromEntries(
    (msg.reactions || []).map(r => [r.emoji, r.count])
  );

  return (
    <motion.div
      initial={{ opacity: 0, y: 8 }} animate={{ opacity: 1, y: 0 }}
      className="rounded-2xl border border-[--mist] bg-[--paper] overflow-hidden"
    >
      <div className="flex">
        {/* Left accent bar */}
        <div className="w-1 flex-shrink-0" style={{ background: accentColor }} />
        <div className="flex-1 p-4 space-y-3">
          {msg.is_featured === 1 && (
            <span className="inline-flex items-center gap-1 text-xs bg-amber-50 text-amber-700 px-2 py-0.5 rounded-full font-medium border border-amber-200">
              ⭐ Featured
            </span>
          )}
          <p className="text-[--forest] text-sm leading-relaxed">{msg.content}</p>
          <div className="flex items-center justify-between gap-2">
            <p className="text-xs text-[--forest]/40">
              {msg.is_anonymous ? 'Anonymous 🌿' : (msg.sender_name || 'Unknown')}
              {' · '}
              {timeAgo(msg.created_at)}
            </p>
            <div className="flex items-center gap-1">
              {EMOJIS.map(emoji => (
                <button
                  key={emoji}
                  disabled={loading}
                  onClick={() => handleReact(emoji)}
                  className="text-xs px-2 py-1 rounded-full transition-all hover:scale-105"
                  style={
                    msg.my_reaction === emoji
                      ? { background: accentColor + '30', transform: 'scale(1.1)' }
                      : { background: 'var(--mist)' }
                  }
                >
                  {emoji} {reactionMap[emoji] ? <span className="ml-0.5">{reactionMap[emoji]}</span> : null}
                </button>
              ))}
            </div>
          </div>
        </div>
      </div>
    </motion.div>
  );
}
```

- [ ] **Step 2: Verify TypeScript**

```bash
cd frontend && npx tsc --noEmit 2>&1 | grep "MessageCard"
```
Expected: no errors.

- [ ] **Step 3: Commit**

```bash
git add frontend/components/modal/MessageCard.tsx
git commit -m "design: redesign MessageCard with accent bar, botanical tokens, per-flower color"
```

---

## Task 14: FlowerModal — Full Redesign

**Files:**
- Modify: `frontend/components/modal/FlowerModal.tsx`

- [ ] **Step 1: Replace FlowerModal.tsx**

```tsx
// frontend/components/modal/FlowerModal.tsx
'use client';
import { useState, useEffect, useCallback } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import useSWR from 'swr';
import toast from 'react-hot-toast';
import api from '@/lib/api';
import { useAuthStore } from '@/store/auth.store';
import { FlowerData } from '@/store/garden.store';
import { MessageCard } from './MessageCard';
import { Button } from '@/components/ui/Button';
import { FlowerSprite } from '@/components/garden/FlowerSprite';
import { hashNumber } from '@/lib/utils';

interface Props {
  flower:  FlowerData | null;
  onClose: () => void;
}

const fetcher = (url: string) => api.get(url).then(r => r.data.data);

const BADGE_STYLE: Record<string, { bg: string; text: string; label: string }> = {
  MOST_LOVED:  { bg: 'bg-[--rose]/10',   text: 'text-[--rose]',   label: '🌸 Most Loved' },
  FEATURED:    { bg: 'bg-amber-50',       text: 'text-amber-700',  label: '⭐ Featured' },
  NEW_BLOOM:   { bg: 'bg-[--sage]/10',   text: 'text-[--sage]',   label: '🌱 New Bloom' },
  STORYTELLER: { bg: 'bg-[--forest]/10', text: 'text-[--forest]', label: '💬 Storyteller' },
};

function growthStage(count: number): 0 | 1 | 2 | 3 {
  if (count >= 20) return 3;
  if (count >= 10) return 2;
  if (count >= 5)  return 1;
  return 0;
}

export function FlowerModal({ flower, onClose }: Props) {
  const user = useAuthStore(s => s.user);
  const [tab, setTab]         = useState<'messages' | 'write'>('messages');
  const [content, setContent] = useState('');
  const [anon, setAnon]       = useState(false);
  const [capsule, setCapsule] = useState('');
  const [capsuleOpen, setCapsuleOpen] = useState(false);
  const [sending, setSending] = useState(false);

  const { data: messages, mutate } = useSWR(
    flower ? `/api/messages/${flower.userId}` : null,
    fetcher,
    { revalidateOnFocus: false }
  );

  useEffect(() => {
    setTab('messages');
    setContent('');
    setAnon(false);
    setCapsule('');
    setCapsuleOpen(false);
  }, [flower]);

  const handleSend = useCallback(async () => {
    if (!flower || !content.trim()) return;
    setSending(true);
    try {
      await api.post('/api/messages', {
        receiverId:          flower.userId,
        content:             content.trim(),
        isAnonymous:         anon,
        timeCapsuleUnlockAt: capsule || undefined,
      });
      toast.success('Message sent!');
      setContent('');
      setCapsule('');
      setCapsuleOpen(false);
      mutate();
      setTab('messages');
    } catch {
      toast.error('Failed to send message');
    } finally {
      setSending(false);
    }
  }, [flower, content, anon, capsule, mutate]);

  const isOwn = user?.id === flower?.userId;
  const stage = flower ? growthStage(flower.messageCount) : 0;
  const shapeIdx = flower ? hashNumber(flower.userId) % 6 : 0;
  const accentColor = flower?.flowerColor ?? 'var(--rose)';

  return (
    <AnimatePresence>
      {flower && (
        <>
          <motion.div
            className="fixed inset-0 bg-black/25 backdrop-blur-[2px] z-40"
            initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }}
            onClick={onClose}
          />
          <motion.div
            className="fixed right-0 top-0 h-full w-full max-w-[420px] bg-[--cream] z-50 shadow-2xl flex flex-col overflow-hidden sm:rounded-l-3xl"
            initial={{ x: '100%' }}
            animate={{ x: 0 }}
            exit={{ x: '100%' }}
            transition={{ type: 'spring', damping: 28, stiffness: 260 }}
          >
            {/* Header */}
            <div
              className="p-5 border-b border-[--mist] flex items-center gap-4"
              style={{ background: accentColor + '18' }}
            >
              {/* Flower sprite scaled down */}
              <div style={{ transform: 'scale(0.55)', transformOrigin: 'center bottom', height: 72, width: 72, flexShrink: 0 }}>
                <FlowerSprite
                  color={accentColor}
                  stage={stage}
                  userId={flower.userId}
                  isSelected={false}
                  isHidden={false}
                  onClick={() => {}}
                  label=""
                  showLabel={false}
                  phaseOffset={shapeIdx * 0.5}
                />
              </div>

              <div className="flex-1 min-w-0">
                <h2 className="font-[family-name:var(--font-playfair)] font-semibold text-[--forest] text-xl truncate">
                  {flower.name}
                </h2>
                <p className="text-xs text-[--forest]/45 mt-0.5">
                  {flower.messageCount} messages · Joined {new Date(flower.joinedAt).toLocaleDateString()}
                </p>
                {flower.badges.length > 0 && (
                  <div className="flex gap-1 mt-2 flex-wrap">
                    {flower.badges.map(b => {
                      const s = BADGE_STYLE[b];
                      if (!s) return null;
                      return (
                        <span key={b} className={`text-xs ${s.bg} ${s.text} px-2 py-0.5 rounded-full font-medium`}>
                          {s.label}
                        </span>
                      );
                    })}
                  </div>
                )}
              </div>

              <button
                onClick={onClose}
                className="text-[--forest]/40 hover:text-[--forest] text-lg p-1 flex-shrink-0 transition-colors"
              >
                ✕
              </button>
            </div>

            {/* Tabs */}
            <div className="flex border-b border-[--mist]">
              {(['messages', 'write'] as const).map(t => (
                <button
                  key={t}
                  onClick={() => setTab(t)}
                  className="flex-1 py-3 text-sm font-medium transition-colors"
                  style={
                    tab === t
                      ? { color: accentColor, borderBottom: `2px solid ${accentColor}` }
                      : { color: 'var(--forest)', opacity: 0.45 }
                  }
                >
                  {t === 'messages' ? 'Messages' : 'Leave a note'}
                </button>
              ))}
            </div>

            {/* Content */}
            <div className="flex-1 overflow-y-auto p-4 space-y-3">
              {tab === 'messages' ? (
                (messages?.length ?? 0) > 0
                  ? messages.map((m: Parameters<typeof MessageCard>[0]['msg']) => (
                      <MessageCard key={m.id} msg={m} onReact={() => mutate()} accentColor={accentColor} />
                    ))
                  : (
                    <div className="flex flex-col items-center gap-4 mt-16 text-[--forest]/30">
                      <svg width="64" height="64" viewBox="0 0 64 64" fill="none">
                        {/* Seedling sprouting */}
                        <line x1="32" y1="56" x2="32" y2="30" stroke="currentColor" strokeWidth="2.5" strokeLinecap="round"/>
                        <ellipse cx="22" cy="36" rx="12" ry="6" fill="currentColor" fillOpacity="0.3" transform="rotate(-30 22 36)"/>
                        <ellipse cx="42" cy="38" rx="11" ry="5" fill="currentColor" fillOpacity="0.3" transform="rotate(25 42 38)"/>
                        <circle cx="32" cy="27" r="5" fill="currentColor" fillOpacity="0.5"/>
                      </svg>
                      <p className="text-sm text-center">No messages yet.<br/>Be the first to leave a note.</p>
                    </div>
                  )
              ) : (
                <div className="space-y-4">
                  {isOwn && (
                    <div className="bg-amber-50 border border-amber-200 rounded-2xl p-3 text-xs text-amber-700">
                      Writing to yourself 🌱 — that&apos;s okay too.
                    </div>
                  )}

                  <div className="relative">
                    <textarea
                      value={content}
                      onChange={e => setContent(e.target.value.slice(0, 300))}
                      placeholder={`Leave a memory for ${flower.name}...`}
                      className="w-full h-44 rounded-2xl border border-[--mist] bg-[--paper] p-4 text-sm resize-none outline-none text-[--forest] placeholder:text-[--forest]/30"
                      style={{ '--tw-ring-color': accentColor } as React.CSSProperties}
                      onFocus={e => e.target.style.borderColor = accentColor}
                      onBlur={e => e.target.style.borderColor = 'var(--mist)'}
                    />
                    <p className={`text-xs absolute bottom-3 right-3 ${content.length >= 280 ? 'text-[--rose]' : 'text-[--forest]/30'}`}>
                      {content.length}/300
                    </p>
                  </div>

                  {/* Anonymous toggle */}
                  <label className="flex items-center justify-between cursor-pointer select-none">
                    <span className="text-sm text-[--forest]/70">Send anonymously 🌿</span>
                    <div
                      className="relative w-10 h-5 rounded-full transition-colors"
                      style={{ background: anon ? accentColor : 'var(--mist)' }}
                      onClick={() => setAnon(a => !a)}
                    >
                      <div
                        className="absolute top-0.5 w-4 h-4 bg-white rounded-full shadow transition-transform"
                        style={{ transform: anon ? 'translateX(22px)' : 'translateX(2px)' }}
                      />
                    </div>
                  </label>

                  {/* Time capsule collapsible */}
                  <div>
                    <button
                      type="button"
                      onClick={() => setCapsuleOpen(o => !o)}
                      className="text-xs text-[--forest]/50 hover:text-[--forest] flex items-center gap-1.5 transition-colors"
                    >
                      🔒 {capsuleOpen ? 'Hide time capsule' : 'Make it a time capsule'}
                    </button>
                    {capsuleOpen && (
                      <input
                        type="datetime-local"
                        value={capsule}
                        onChange={e => setCapsule(e.target.value)}
                        className="mt-2 w-full rounded-xl border border-[--mist] bg-[--paper] px-3 py-2 text-sm outline-none text-[--forest]"
                      />
                    )}
                  </div>

                  <button
                    onClick={handleSend}
                    disabled={!content.trim() || sending}
                    className="w-full py-3 rounded-full font-semibold text-white text-sm transition-opacity disabled:opacity-40 disabled:cursor-not-allowed"
                    style={{ background: accentColor }}
                  >
                    {sending ? 'Sending...' : 'Send Message'}
                  </button>
                </div>
              )}
            </div>
          </motion.div>
        </>
      )}
    </AnimatePresence>
  );
}
```

- [ ] **Step 2: Verify TypeScript**

```bash
cd frontend && npx tsc --noEmit 2>&1 | grep "FlowerModal"
```
Expected: no errors.

- [ ] **Step 3: Commit**

```bash
git add frontend/components/modal/FlowerModal.tsx frontend/components/modal/MessageCard.tsx
git commit -m "design: redesign FlowerModal and MessageCard with per-flower accent color system"
```

---

## Task 15: Admin Export Auth Fix

**Files:**
- Modify: `frontend/app/admin/page.tsx`

- [ ] **Step 1: Add authenticated export function and update export tab**

Find the export handler section in `admin/page.tsx`. Add the `exportSection` async function after the existing action handlers (after the `deleteSection` function, around line 68), then replace the `<a href>` download links:

```tsx
// Add after deleteSection function (around line 68):
const exportSection = async (id: string, format: 'json' | 'csv') => {
  try {
    const res = await api.get(`/api/admin/sections/${id}/export?format=${format}`, {
      responseType: 'blob',
    });
    const url = URL.createObjectURL(res.data as Blob);
    const a   = document.createElement('a');
    a.href     = url;
    a.download = `section-${id}.${format}`;
    document.body.appendChild(a);
    a.click();
    document.body.removeChild(a);
    URL.revokeObjectURL(url);
  } catch {
    toast.error('Export failed');
  }
};
```

Replace the export tab section (the two `<a href>` elements) with:

```tsx
{tab === 'export' && (
  <div className="space-y-4">
    <h2 className="text-xl font-semibold text-[--forest]">Export</h2>
    {(sections || []).map(s => (
      <Card key={s.id}>
        <div className="flex items-center justify-between">
          <div>
            <p className="font-medium text-[--forest]">{s.name}</p>
            <p className="text-sm text-[--forest]/50">{s.member_count} members</p>
          </div>
          <div className="flex gap-2">
            <button
              onClick={() => exportSection(s.id, 'json')}
              className="text-sm border border-[--mist] rounded-full px-3 py-1.5 hover:bg-[--mist] transition text-[--forest]"
            >
              JSON
            </button>
            <button
              onClick={() => exportSection(s.id, 'csv')}
              className="text-sm border border-[--mist] rounded-full px-3 py-1.5 hover:bg-[--mist] transition text-[--forest]"
            >
              CSV
            </button>
          </div>
        </div>
      </Card>
    ))}
  </div>
)}
```

Also update `h2` in other tabs to use `text-[--forest]` instead of `text-stone-900`:
- Replace all `text-stone-900` with `text-[--forest]`
- Replace all `text-stone-500` with `text-[--forest]/50`
- Replace all `text-stone-600` with `text-[--forest]/70`
- Replace all `text-stone-800` with `text-[--forest]`
- Replace all `bg-white` in the sidebar with `bg-[--paper]`
- Replace `border-stone-100` with `border-[--mist]`
- Replace `font-[family-name:var(--font-lora)]` with `font-[family-name:var(--font-playfair)]`

- [ ] **Step 2: Verify TypeScript**

```bash
cd frontend && npx tsc --noEmit 2>&1 | grep "admin"
```
Expected: no errors.

- [ ] **Step 3: Full TypeScript check**

```bash
cd frontend && npx tsc --noEmit 2>&1 | head -40
```
Expected: 0 errors total (or only pre-existing unrelated type errors).

- [ ] **Step 4: Commit**

```bash
git add frontend/app/admin/page.tsx
git commit -m "fix(admin): replace unauthenticated export links with authenticated blob fetch"
```

---

## Spec Coverage Check

| Spec Section | Task |
|---|---|
| Design system — palette, fonts, grain, keyframes | Task 1 |
| Backend `as never` casts | Task 2 |
| `h()` / `ah()` typed wrappers | Task 2 |
| Garden store `viewMode` | Task 3 |
| Button/Input/Card new tokens | Task 4 |
| Landing page asymmetric hero | Task 5 |
| Landing demo flowers + badges | Task 5 |
| Landing how-it-works + theme previews | Task 5 |
| Login botanical split layout | Task 6 |
| Register botanical split layout + seedlings | Task 7 |
| CloudsAnimation pure CSS (perf) | Task 8 |
| GardenScene `selectedUserId` | Task 9 |
| FlowerMesh selected glow | Task 9 |
| GardenCanvas dual hills + sun easter egg | Task 10 |
| GardenHUD redesign + search wired + 3D toggle | Task 11 |
| Garden page search filter + 2D/3D toggle | Task 12 |
| MessageCard accent bar | Task 13 |
| FlowerModal full redesign + per-flower color | Task 14 |
| FlowerModal TS fix (`messages?.length`) | Task 14 |
| Admin export auth | Task 15 |

All spec requirements covered. ✓
