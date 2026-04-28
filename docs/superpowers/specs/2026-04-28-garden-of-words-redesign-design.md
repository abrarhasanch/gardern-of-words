# Garden of Words — Full Redesign & Integration

**Date:** 2026-04-28  
**Status:** Approved  
**Scope:** Full frontend redesign + backend bug fixes + frontend-backend integration gaps

---

## 1. Design System

### Typography
| Role | Font | Weight |
|------|------|--------|
| Display / Headings | Playfair Display | 600, 700 |
| Body / UI | Nunito | 400, 500, 600 |

Replace current Lora + DM Sans across all pages.

### Color Palette
```css
--cream:  #fdf6e8   /* page background — warm parchment */
--forest: #1e2d1f   /* primary text — deep ink */
--rose:   #c85a6e   /* primary accent */
--sage:   #5a8c6a   /* secondary accent — botanical green */
--amber:  #e8a23c   /* highlight — golden hour */
--paper:  #fffbf2   /* card / surface background */
--mist:   #f0e8d8   /* borders, hover states */
```

### Texture & Atmosphere
- Grain overlay: `::before` pseudo-element on `body`, SVG noise filter at 4% opacity
- Scattered SVG petal/leaf silhouettes on landing hero (decorative, pointer-events: none)
- No box-shadows on cards — flat warm feel with `--mist` border only

### Cursor
- Keep existing `.cursor-shovel` (crosshair) on garden canvas

### Global CSS changes
- Replace `--accent: #e879a3` with `--rose: #c85a6e` as primary accent
- Replace `--background: #fdf8f0` with `--cream: #fdf6e8`
- Add `--forest`, `--sage`, `--amber`, `--paper`, `--mist` variables
- Import Playfair Display + Nunito from Google Fonts in `layout.tsx`
- All `h1/h2/h3` → Playfair Display
- All body text → Nunito

---

## 2. Landing Page (`app/page.tsx`)

### Layout
Full-viewport asymmetric hero split. Not centered. Feels editorial.

```
[NAV]
  Left: "Garden of Words" logo — Playfair Display, forest color
  Right: "Sign in" (ghost) + "Join free" (rose filled, rounded pill)
  Background: transparent, becomes frosted on scroll

[HERO — full viewport height]
  Left 55%:
    Eyebrow: small caps tag "✦ For graduating classes"
    H1 (Playfair Display, 80px, stacked lines):
      "Every message
       blooms into
       a flower."
    Subtext (Nunito 18px, forest/70%):
      "A living digital garden where your class shares
       memories, leaves messages, and watches each
       other bloom — one flower at a time."
    CTAs (flex row, gap-4):
      Primary: "Enter Your Garden" — rose bg, white text, rounded pill
      Secondary: "Create Account" — mist border, forest text
    Decorative scattered petal SVGs below CTAs

  Right 45%:
    Live demo garden (div, not canvas):
      3 FlowerSprite components with demo data
      stage 2 flower (pink), stage 1 (violet), stage 3 (orange)
      Sway animation via CSS (animate-sway)
      Soft radial amber/rose glow behind (CSS radial-gradient)
    Floating badge chips:
      "🌸 Most Loved" — animate: float up, fade in, delay 1.2s
      "🌱 New Bloom"  — animate: float up, fade in, delay 1.8s

[HOW IT WORKS — 3 steps]
  Horizontal row, connected by SVG dotted botanical path
  Step 1: Join a Section — icon + 2 lines
  Step 2: Leave Memories — icon + 2 lines
  Step 3: Watch it Grow — icon + 2 lines

[THEME PREVIEWS — 4 cards]
  Grid 2×2 on mobile, 4×1 on desktop
  Each card: colored background (theme sky color), theme name, small flower sprite
  SPRING / FANTASY / NIGHT / AUTUMN

[FOOTER]
  Centered, minimal: logo + "Made with ❤️ for graduates"
```

### Animations
- H1 words stagger-reveal: Framer Motion `initial={{ opacity: 0, y: 20 }}`, 0.1s delay per word
- Badge floaters: `initial={{ opacity: 0, y: 30 }}`, spring animation
- Primary CTA: subtle pulse `@keyframes` on `box-shadow`
- Demo flowers: CSS `animate-sway` with staggered `animation-delay`
- Remove existing canvas particle system (FloatingParticles) — too subtle; replace with SVG petals

---

## 3. Auth Pages

### Shared Layout
Full-screen horizontal split on desktop. Mobile: illustration collapses, form fills screen.

```
[Left 40% — illustration panel]
  Background: --forest (#1e2d1f)
  Large centered botanical SVG illustration (inline, not image)
  Quote text in Playfair Display italic, cream/70%
  Small scattered petal silhouettes

[Right 60% — form panel]
  Background: --cream
  Back arrow → home (top-left, ghost button)
  Form centered vertically
```

### Login Page (`app/(auth)/login/page.tsx`)
```
Illustration: single tall flower in full bloom (stage 3 SVG)
Quote: "Your garden remembers everything."

Form:
  H1: "Welcome back" (Playfair Display)
  Subtext: "Your flowers missed you."
  Email input
  Password input
  "Sign In" button — full width, rose, rounded-xl
  Error shake animation — keep existing logic
  "No account? Create one →" link
```

### Register Page (`app/(auth)/register/page.tsx`)
```
Illustration: 3 seedlings (stage 0) sprouting from soil
Quote: "Every great garden starts with one seed."

Form:
  H1: "Plant your seed" (Playfair Display)
  Subtext: "Join your class garden."
  Full Name input
  Email input
  Password input + PasswordStrength bar (keep existing, restyle)
  Confirm Password input
  Section Code input:
    font-mono, uppercase auto-transform
    pill shape, monospace style
    Helper text: "Ask your teacher for the code"
  "Create Account" button — full width, rose
  "Already have an account? Sign in →" link
```

### Input Component Restyling
- Border: `--mist` default → `--rose` on focus
- No box-shadow — only border transition
- Rounded: `rounded-xl` (keep existing)
- Height: increase to `py-3` (slightly taller)

---

## 4. Garden View

### Files affected
- `components/garden/GardenCanvas.tsx` — 2D meadow (primary view)
- `components/garden/GardenScene.tsx` — 3D R3F (secondary view)
- `components/garden/GardenHUD.tsx` — HUD overlay
- `components/garden/CloudsAnimation.tsx` — performance rebuild
- `components/garden/FlowerSprite.tsx` — minor style tweaks
- `store/garden.store.ts` — add `viewMode` field
- `app/(main)/garden/[sectionId]/page.tsx` — wire search + viewMode

### 4a. CloudsAnimation — rebuild (perf fix)
Replace 60fps `setState` loop with pure CSS animation.

```tsx
// Each cloud: positioned absolutely, uses @keyframes drift-N
// 10 clouds with different animation-duration and animation-delay
// Zero JS after mount
```

Add to `globals.css`:
```css
@keyframes drift {
  from { transform: translateX(-200px); }
  to   { transform: translateX(calc(100vw + 200px)); }
}
```

Each cloud div gets `animation: drift Xs linear infinite` with unique duration (60s–120s) and `animation-delay` offset.

### 4b. GardenCanvas — 2D meadow
Keep existing logic (edge-scroll, zoom-on-select, positions). Visual changes:

- Sky gradient more saturated per theme
- Hill SVG path — add a second overlapping hill layer for depth
- Sun: wire easter egg (sun SVG currently has `pointer-events-none` — remove it):
  - Remove `pointer-events-none` from sun wrapper div
  - Add `onClick` handler: after 2s hover, toggle `.sun-blink` CSS class
  - `.sun-blink` triggers `@keyframes sun-blink` (opacity 1 → 0.3 → 1, 0.4s, repeating every 3s)
  - Use `useRef` + `setTimeout` to manage hover timer; clear on mouse-leave
- Edge scroll arrows: replace opacity-30 text arrows with proper SVG chevrons, animated on scroll

### 4c. GardenScene — 3D view (fix + wire)
Add missing `selectedUserId` prop:
```tsx
interface Props {
  flowers: FlowerData[];
  theme: Theme;
  onSelect: (userId: string) => void;
  selectedUserId: string | null;  // ADD
}
```

In `FlowerMesh`: selected flower gets `scale={1.3}` + emissive glow boost.

### 4d. GardenHUD — redesign + wire search
```
Top-left pill: "[theme-icon] [SectionName] · N members"
  theme icons: 🌸 / ✨ / 🌙 / 🍂

Top-center search:
  Keep existing expand-on-focus behavior
  WIRE: call onSearch(q) → garden page filters flowers array
  Pass filtered flowers to GardenCanvas

Top-right: 
  Avatar circle (flower color, 32px)
  User name
  Logout button

Bottom-left: 🎵 sound toggle (keep)

Bottom-right: NEW "⬡ 3D" toggle button
  Frosted pill
  Triggers viewMode switch in store
```

### 4e. Garden Page — wire everything
```tsx
const [search, setSearch] = useState('');
const viewMode = useGardenStore(s => s.viewMode);

const visibleFlowers = useMemo(
  () => flowers.filter(f => f.name.toLowerCase().includes(search.toLowerCase())),
  [flowers, search]
);

// Pass visibleFlowers to GardenCanvas/GardenScene
// Pass setSearch to GardenHUD
// Conditionally render GardenCanvas vs GardenScene based on viewMode
```

### 4f. Garden Store — add viewMode
```ts
viewMode: '2d' | '3d'
setViewMode: (mode: '2d' | '3d') => void
```

---

## 5. FlowerModal ("The Letter")

### File: `components/modal/FlowerModal.tsx`

```
[HEADER]
  Background: flower's color at 12% opacity (dynamic inline style)
  Left: FlowerSprite component scaled to ~72px via wrapper div `style={{ transform: 'scale(0.65)', transformOrigin: 'center bottom' }}` — FlowerSprite has no size prop; use CSS scale wrapper
  Right of flower:
    Name — Playfair Display 20px
    "N messages · Joined [date]"
    Badges row — pill chips, each with own color:
      MOST_LOVED  → rose bg/text
      FEATURED    → amber bg/text
      NEW_BLOOM   → sage bg/text
      STORYTELLER → forest bg/text
  Top-right: × close button

[TABS]
  "Messages" | "Leave a note"
  Active: bottom border in flower's own color (not always rose)
  Inactive: --mist text

[MESSAGES TAB]
  MessageCard redesign (see Section 5a)
  Empty state: animated sprouting SVG + "Be the first to leave a note"

[WRITE TAB]
  "Writing to [name]..." — sage colored header line
  Textarea (180px tall, warm border, focus ring = flower color)
  Char counter bottom-right, turns --rose at 280+/300
  Anonymous toggle: styled toggle switch (replace checkbox)
  Time capsule: collapsible "🔒 Make it a time capsule" button
    Expands to datetime-local input
  Send button: full width, flower's own color as bg
  Self-message notice: amber banner "Writing to yourself 🌱"
```

### 5a. MessageCard redesign
```
Card: --paper bg, --mist border, rounded-2xl
Left: 3px vertical accent bar in receiver's flower color
Content: Nunito 14px, relaxed line-height
Bottom row:
  Left: sender name (or "Anonymous 🌿") · timeAgo
  Right: emoji reaction pills
    Active reaction: flower-color bg at 20% opacity
    Inactive: --mist bg
Featured: amber ⭐ star badge top-right of card
Locked time-capsule: envelope SVG + "Unlocks [date]" centered
```

---

## 6. Backend Fixes

### Fix 1: Express 5 TypeScript handler typing
**Problem:** Every route uses `as never` cast — hides real type errors.  
**Fix:** Add `backend/src/utils/handler.ts` with two wrappers:
```ts
import { Request, Response, NextFunction, RequestHandler } from 'express';
import { AuthRequest } from '../types/index';

// Public routes (req is plain Request)
export const h = (fn: (req: Request, res: Response) => Promise<void>): RequestHandler =>
  fn as RequestHandler;

// Authenticated routes (req is AuthRequest — has req.user)
export const ah = (fn: (req: AuthRequest, res: Response) => Promise<void>): RequestHandler =>
  fn as unknown as RequestHandler;
```
Usage: public controllers use `h(controller)`, authenticated controllers use `ah(controller)`.  
Middleware like `authenticate` and `requireAdmin` cast to `RequestHandler` directly at the `router.use()` call.  
Remove all `as never` casts.

### Fix 2: Search wiring
**Problem:** `onSearch={() => {}}` in garden page — search does nothing.  
**Fix:** Pass `setSearch` to `GardenHUD`, filter `flowers` in garden page, pass `visibleFlowers` to canvas.

### Fix 3: CloudsAnimation performance
**Problem:** `setState` called 60 times/second for cloud positions.  
**Fix:** Pure CSS `@keyframes drift` with `animation-delay` per cloud. Zero JS per frame.

### Fix 4: Admin export auth
**Problem:** `<a href={apiUrl/export}>` — no Authorization header, fails with 401.  
**Fix:** Replace with authenticated fetch + `URL.createObjectURL`:
```ts
const exportSection = async (id: string, format: string) => {
  const res = await api.get(`/api/admin/sections/${id}/export?format=${format}`, {
    responseType: 'blob'
  });
  const url = URL.createObjectURL(res.data);
  const a = document.createElement('a');
  a.href = url; a.download = `section-${id}.${format}`; a.click();
  URL.revokeObjectURL(url);
};
```

### Fix 5: FlowerModal TypeScript
**Problem:** `messages?.length > 0` — TypeScript error when messages is undefined.  
**Fix:** `(messages?.length ?? 0) > 0`

### Fix 6: GardenScene selectedUserId
**Problem:** `GardenScene` has no `selectedUserId` prop; selected flower has no visual feedback in 3D mode.  
**Fix:** Add prop to interface + pass to `FlowerMesh` for scale/glow boost.

---

## 7. Files Changed (complete list)

### Frontend
| File | Change |
|------|--------|
| `app/layout.tsx` | New fonts (Playfair Display + Nunito), CSS variables |
| `app/globals.css` | New palette, grain texture, cloud keyframes |
| `app/page.tsx` | Full redesign — asymmetric hero, live demo flowers |
| `app/(auth)/login/page.tsx` | Split layout, botanical illustration |
| `app/(auth)/register/page.tsx` | Split layout, botanical illustration |
| `app/(main)/garden/[sectionId]/page.tsx` | Wire search, viewMode toggle |
| `components/garden/CloudsAnimation.tsx` | Pure CSS rebuild |
| `components/garden/GardenCanvas.tsx` | Visual upgrades, sun easter egg |
| `components/garden/GardenScene.tsx` | Add selectedUserId prop |
| `components/garden/GardenHUD.tsx` | Redesign + search wired |
| `components/garden/FlowerSprite.tsx` | Minor style tweaks |
| `components/modal/FlowerModal.tsx` | Full redesign + TS fix |
| `components/modal/MessageCard.tsx` | Redesign with accent bar |
| `components/ui/Input.tsx` | Warm border restyling |
| `components/ui/Button.tsx` | New color tokens |
| `store/garden.store.ts` | Add viewMode |
| `app/admin/page.tsx` | Fix export + restyle |

### Backend
| File | Change |
|------|--------|
| `src/utils/handler.ts` | New — typed handler wrapper |
| `src/routes/auth.routes.ts` | Remove `as never`, use `h()` |
| `src/routes/section.routes.ts` | Remove `as never`, use `h()` |
| `src/routes/garden.routes.ts` | Remove `as never`, use `h()` |
| `src/routes/message.routes.ts` | Remove `as never`, use `h()` |
| `src/routes/reaction.routes.ts` | Remove `as never`, use `h()` |
| `src/routes/admin.routes.ts` | Remove `as never`, use `h()` |

---

## 8. Out of Scope
- Sound/music player (toggle exists, actual audio not implemented — leave as stub)
- Mobile touch scrolling for garden canvas
- New DB schema changes — no migrations needed
- R3F → WebGL optimization passes
