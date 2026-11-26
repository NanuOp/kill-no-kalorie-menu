# Kill No Kalorie — Next.js + Django Walkthrough

A step-by-step guide to how the static Next.js marketing site and the Django REST API fit together, how to run them locally, and how to ship a single production process.

---

## 1. Big picture

The site has two layers:

| Layer | Role | Tech |
|-------|------|------|
| **Frontend** | Scroll-driven marketing site, city pages, menus, quest gamification | Next.js 14 (App Router), Tailwind, GSAP, Framer Motion |
| **Backend** | Live menus, reviews, reservations, orders, admin | Django 5 + Django REST Framework + SQLite (dev) / PostgreSQL (prod) |

They connect in two modes:

### Development — two processes

```
Browser → http://localhost:3000  (Next.js dev server)
              │
              └─ /api/* proxied to → http://localhost:8000  (Django)
```

You edit React components with hot reload. Django serves the API and admin.

### Production — one process

```
Browser → http://your-domain.com
              ├─ /, /thane/, /chennai/, …  →  static HTML/JS from out/  (built by Next)
              ├─ /api/*                     →  Django REST
              └─ /admin/                    →  Django admin
```

Next is exported as static files (`npm run build:django`). Django serves those files at the site root and handles all dynamic traffic under `/api/`.

---

## 2. Repository layout

```
KillnoKalorie/
├── app/                    # Next.js pages (home, city routes, SEO)
├── components/             # UI (Nav, MenuList, PizzaScroll, quest HUD, …)
├── data/                   # Static fallback: cities.ts, menus/*.ts
├── lib/
│   ├── api.ts              # HTTP client for Django REST (knkApi)
│   ├── cms.ts              # Unified data: API first, static fallback
│   ├── menuTypes.ts        # Shared City / CityMenu types
│   └── quest.ts            # Client-only gamification (localStorage)
├── public/                 # Images, PDF menus, pizza scroll frames
├── out/                    # Next static export (after build:django) — gitignored
├── backend/
│   ├── api/                # Models, serializers, views, seed command
│   ├── knk/                # Django settings, urls, frontend static server
│   └── manage.py
├── next.config.mjs         # Dev API proxy + static export toggle
└── .env.example            # API_URL for server-side fetch
```

**Key idea:** `data/` is the offline source of truth. `backend/` can be seeded from the same files. `lib/cms.ts` bridges both worlds so the site never breaks when Django is down.

---

## 3. First-time setup

### Prerequisites

- Node 18+ and npm
- Python 3.12+
- (Production) PostgreSQL

### Backend

```bash
cd backend
python -m venv .venv
source .venv/bin/activate          # Windows: .venv\Scripts\activate
pip install -r requirements.txt
cp .env.example .env
python manage.py migrate
python manage.py seed_knk          # imports menus from data/menus/*.ts
python manage.py seed_platform     # admin: Drupad / Drupad124@
```

Verify the API:

```bash
curl http://localhost:8000/api/branch/thane/ | head
curl "http://localhost:8000/api/menu/?branch=thane" | head
```

### Frontend

From the repo root:

```bash
npm install
cp .env.example .env.local         # optional
npm run dev
```

Open http://localhost:3000. City pages: `/thane/`, `/gandhidham/`, `/chennai/`.

---

## 4. Development workflow

### Start both servers

**Terminal 1 — Django (port 8000)**

```bash
cd backend && source .venv/bin/activate
python manage.py runserver 8000
```

**Terminal 2 — Next (port 3000)**

```bash
npm run dev
```

`next.config.mjs` rewrites `/api/:path*` → `http://localhost:8000/api/:path*` in development only.

### Environment variables

| Variable | Where | Default | Purpose |
|----------|-------|---------|---------|
| `API_URL` | Server / build only (`.env.local`) | `http://localhost:8000` | SSR and `generateStaticParams` fetch Django |
| `NEXT_PUBLIC_API_URL` | Browser | *(empty)* | Leave empty so the browser uses same-origin `/api` |

**Rule of thumb:** don’t set `NEXT_PUBLIC_API_URL` in dev — the proxy handles it. In production, leave it empty too so `/api` stays on the same domain as the site.

### What happens when you open `/thane/`

1. Next server component runs `getCityPageData("thane")` from `lib/cms.ts`.
2. `cms` calls `knkApi.branch("thane")` and `knkApi.menu("thane")` against `API_URL`.
3. If Django responds → live DB data is rendered.
4. If Django is down → falls back to `data/cities.ts` and `data/menus/thane.ts`.
5. Page revalidates every 60 seconds in dev/prod Next mode (not in static export).

### Editing menus

| Goal | Do this |
|------|---------|
| Quick static site change | Edit `data/menus/*.ts`, refresh |
| Live API + admin | Edit in Django admin, or re-run `python manage.py seed_knk --reset` |
| Keep both in sync | Change `data/menus/*.ts` first, then seed |

Prices exist in the DB and seed files but are **stripped in the UI** (`stripPrices` in `cms.ts` and `MenuList.tsx`) per product decision.

---

## 5. Data flow diagram

```
                    ┌─────────────────┐
                    │  data/menus/*.ts │
                    │  data/cities.ts  │
                    └────────┬────────┘
                             │ seed_knk
                             ▼
┌──────────┐   GET /api/*   ┌──────────────┐
│ Next.js  │ ◄───────────── │ Django + DB  │
│ lib/cms  │                │ /admin/      │
└────┬─────┘                └──────────────┘
     │ fallback if API fails
     ▼
  data/ (static TS)
```

**Client-side writes** (reviews, reservations, orders) go through `lib/api.ts` → `knkApi` → POST `/api/...`. These are not wired into UI forms yet; the client is ready.

---

## 6. API reference (quick)

Base URL: `http://localhost:8000` (dev) or same origin in production.

| Method | Path | Use |
|--------|------|-----|
| GET | `/api/branches/` | List all branches |
| GET | `/api/branch/{city}/` | Branch detail + must-try items |
| GET | `/api/menu/?branch={city}` | Full menu |
| GET | `/api/menu/?branch={city}&category={name}` | One category |
| GET | `/api/search/?q={query}&branch={city}` | Dish search |
| POST | `/api/reviews/` | Submit review (moderated) |
| POST | `/api/reserve/` | Table reservation |
| POST | `/api/order/` | Place order (server validates prices) |
| GET | `/api/order/{id}/` | Order status |

Example — place an order:

```bash
curl -X POST http://localhost:8000/api/order/ \
  -H 'Content-Type: application/json' \
  -d '{
    "branch": "chennai",
    "customer_name": "Rahul",
    "customer_phone": "9876543210",
    "lines": [{"menu_item_id": 1, "quantity": 2}]
  }'
```

From TypeScript:

```ts
import { knkApi } from "@/lib/api";

const menu = await knkApi.menu("thane");
await knkApi.submitReview({
  branch: "thane",
  author_name: "Priya",
  rating: 5,
  text: "Best pizza in Naupada.",
});
```

---

## 7. Production deploy

### Build the static frontend

```bash
npm run build:django
```

This sets `NEXT_OUTPUT=export`, writes static HTML/JS/assets to `out/`, and enables `trailingSlash: true` for clean Django routing.

Django serves `out/` automatically via `backend/knk/frontend.py` (default path: `../out`).

### Run Django

```bash
cd backend
# .env: DATABASE_URL, DJANGO_SECRET_KEY, DJANGO_DEBUG=false
python manage.py migrate
python manage.py seed_knk          # or manage via admin
python manage.py collectstatic --noinput   # if whitenoise installed
gunicorn knk.wsgi:application --bind 0.0.0.0:8000
```

Optional: `pip install whitenoise` for compressed admin static files (auto-enabled if installed).

### URL map in production

| URL | Served by |
|-----|-----------|
| `/` | `out/index.html` |
| `/thane/` | `out/thane/index.html` |
| `/_next/static/...` | `out/_next/static/...` |
| `/api/menu/?branch=thane` | Django REST |
| `/admin/` | Django admin |

---

## 8. Useful npm scripts

| Script | What it does |
|--------|----------------|
| `npm run dev` | Next dev server + frame manifest |
| `npm run build` | Standard Next build (ISR, can deploy to Vercel) |
| `npm run build:django` | Static export to `out/` for Django bundle |
| `npm run check:cms` | Verifies static fallback in `lib/cms.ts` works |
| `npm run frames` | Regenerate pizza scroll frame manifest |

---

## 9. Page structure (reminder)

**Home:** `Nav → PizzaScroll → HomeSections → Footer`

**City:** `Nav → CityHero → CityReviews → MenuList → CityContact → Footer`

City slugs: `thane`, `gandhidham`, `chennai`.

---

## 10. Troubleshooting

| Symptom | Likely cause | Fix |
|---------|--------------|-----|
| City page shows old/static menu | Django not running | Start `runserver 8000`; or intentional fallback |
| `/api/...` 404 on :3000 | Django down or wrong port | Check terminal 1; confirm `API_URL` |
| CORS error in browser | `NEXT_PUBLIC_API_URL` set to full Django URL | Clear it; use proxy / same origin |
| `out/` 404 on Django | Forgot `build:django` | Run `npm run build:django` |
| webpack chunk errors after big edits | Stale `.next` cache | `rm -rf .next && npm run dev` |
| Empty menu in admin | DB not seeded | `python manage.py seed_knk` |
| Port conflict | `next dev` and `next start` same port | Only run one |

---

## 11. What’s intentionally not connected yet

These work in isolation; wiring them into the UI is the next layer:

- **Review submission form** → `knkApi.submitReview`
- **Reservation form** → `knkApi.reserve`
- **Order flow** → `knkApi.order` + `knkApi.orderStatus`
- **Live menu refresh** in `MenuList` without page reload (client fetch)
- **Quest progress** — still `localStorage` only; no cross-device sync

The architecture supports all of the above without changing the deploy model.

---

## 12. Related docs

- `context_KNK_website.md` — brand vision, scroll journey, original spec
- `docs/BUILD_LOG.md` — feature changelog (what was built and why)
- `backend/README.md` — API-focused quick reference


staff,knk-staff-dev
