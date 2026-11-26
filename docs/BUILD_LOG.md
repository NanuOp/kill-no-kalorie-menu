# Kill No Kalorie — Build Log (What & Why)

This document records **what was built**, **what changed**, and **why** — for Obsidian / graphify context.

## Project goal

Turn the KNK brand (pure-veg cafe, 3 cities) into a production Next.js marketing site with scroll storytelling, per-city menus, SEO, and playful exploration mechanics — without a backend.

## Stack (as implemented)

| Layer | Choice | Why |
|-------|--------|-----|
| Framework | Next.js 14 App Router | SSG for city pages, metadata API, fast deploy |
| Styling | Tailwind + Anton/Inter/JetBrains | Matches editorial menu repo aesthetic |
| Motion | Framer Motion + GSAP ScrollTrigger | Reveal animations + pinned image scroll |
| Data | TypeScript modules (`data/`) | No CMS yet; menus from OCR/PDF sources |
| Quest state | `localStorage` via `lib/quest.ts` | Gamification without auth/backend |

## Major features added

### 1. City pages (`/thane`, `/gandhidham`, `/chennai`)

- **What:** Static pages with hero, reviews, menu, contact, JSON-LD Restaurant schema.
- **Why:** SEO + one URL per branch; `generateStaticParams` for cheap hosting.
- **Files:** `app/[city]/page.tsx`, `data/cities.ts`, `data/menus/*.ts`, `components/CityHero.tsx`, `components/CityReviews.tsx`.

### 2. Menu system

- **What:** Structured categories per city; preview items + "Unlock/More" modal for full category; PDF link.
- **Why:** Long menus are overwhelming; modal keeps page scannable; PDF stays source of truth.
- **Modified:** Prices stripped from UI (`stripPrices` in `MenuList.tsx`) per client request.
- **Files:** `components/MenuList.tsx`, `lib/menuTypes.ts`, `data/menus/`.

### 3. Home page journey

- **What:** GSAP scroll-scrubbed pizza frame sequence (`PizzaScroll`), then editorial sections (seasonals, signatures, city chooser).
- **Why:** User wanted cinematic hero + gamified exploration; maps scroll removed as low quality.
- **Frames:** `public/sequences/pizza` (240 PNGs), symlinked as `public/Pizza Landing`.
- **Files:** `components/PizzaScroll.tsx`, `components/HomeSections.tsx`, `app/page.tsx`.

### 4. Indulgence Quest (gamification)

- **What:** XP, levels, badges, floating passport HUD, toasts — earned by visiting cities, opening menu categories, toggling seasons.
- **Why:** User asked to gamify the site and make it interactive beyond static content.
- **Files:** `lib/quest.ts`, `components/QuestProvider.tsx`, `components/QuestCityTracker.tsx`, `components/TiltCard.tsx`, `components/ScrollProgress.tsx`.

### 5. Reviews placement

- **What:** `CityReviews` moved **above** menu on all city pages.
- **Why:** Social proof before the menu drives trust (matches reference design).

### 6. Loading & polish

- **What:** Route-level skeletons (`app/loading.tsx`, `app/[city]/loading.tsx`), scroll-padding for sticky nav, modal animation.
- **Why:** Perceived performance on slow networks.

### 7. SEO

- **What:** `app/sitemap.ts`, `app/robots.ts`, per-city `generateMetadata`, OpenGraph images.
- **Why:** Production launch readiness.

## Removed or replaced

| Removed | Replaced with | Why |
|---------|---------------|-----|
| Maps scroll sequence | Nothing (deleted from home) | User: "looks trash" |
| Static `PizzaHero` | `PizzaScroll` (GSAP) | User wanted image scroll animation |
| Floating emojis on hero | None | User requested emoji removal |
| Badge emojis in quest HUD | Two-letter codes (FB, ME, …) | Same |

## Key dependencies added

- `gsap` — ScrollTrigger pinned canvas frame scrubbing in `PizzaScroll.tsx`.
- `framer-motion` — Reveals, quest HUD, tilt cards (already present).

## Data sources

- City contact/ratings/links: `data/cities.ts` (Google/Zomato/Swiggy).
- Menus: `data/menus/*.ts` derived from `.md` menu files in repo root.
- Images: `public/menu/` dish photos; sequence frames in `public/sequences/pizza`.

### 8. Django REST API (`backend/`)

- **What:** Production API — branches, menus, search, reviews, reservations, orders with server-side price validation.
- **Why:** `context_KNK_website.md` specifies Django + PostgreSQL + AJAX endpoints; admin for live menu/order management.
- **Endpoints:** `GET /api/branch/{city}`, `GET /api/menu`, `GET /api/search`, `POST /api/reviews`, `POST /api/reserve`, `POST /api/order`
- **Files:** `backend/`, `lib/api.ts`
- **Seed:** `python manage.py seed_knk` imports from `data/menus/*.ts`


- Quest progress is client-only (`localStorage`) — no cross-device sync.
- Menu prices hidden in UI but may exist in source TS from OCR.
- Pizza frames are full PNGs — WebP would reduce bandwidth.
- `ScrollSequence.tsx` retained but unused on home (GSAP replaced Framer scroll there).

## Page order (city)

```
Nav → CityHero → CityReviews → MenuList → CityContact → Footer
```

## Page order (home)

```
Nav → PizzaScroll → HomeSections → Footer
```

## Environment / dev notes

- Run `rm -rf .next && npm run dev` if webpack chunk errors after big changes.
- Do not run `next dev` and `next start` on the same port simultaneously.
- Frame manifest auto-regenerates via `predev` / `prebuild` (`scripts/generate-frame-manifest.mjs`).
