# Kill No Kalorie — Django API

Production REST API for branches, menus, reviews, reservations, and orders.

## Quick start (SQLite — no Postgres needed)

```bash
cd backend
python -m venv .venv
source .venv/bin/activate
pip install -r requirements.txt
cp .env.example .env
python manage.py migrate
python manage.py seed_knk
python manage.py runserver 8000
```

Admin: http://localhost:8000/admin/ (create superuser with `createsuperuser`)

## PostgreSQL (production)

```bash
# .env
DATABASE_URL=postgres://user:pass@localhost:5432/knk
DJANGO_DEBUG=false
DJANGO_SECRET_KEY=<random>
```

## API endpoints

| Method | Path | Description |
|--------|------|-------------|
| GET | `/api/branches/` | List all branches |
| GET | `/api/branch/{city}/` | Branch detail + must-try specials |
| GET | `/api/menu/?branch={city}` | Full menu by branch |
| GET | `/api/menu/?branch={city}&category={cat}` | Filter by category |
| GET | `/api/search/?q={query}&branch={city}` | Search dishes |
| POST | `/api/reviews/` | Submit a review (moderated) |
| POST | `/api/reserve/` | Table reservation |
| POST | `/api/order/` | Place order (server-validated prices) |
| GET | `/api/order/{id}/` | Order status |

### Example: place order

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

## Frontend

### Dev (Next + Django side by side)

Terminal 1 — Django API on :8000:

```bash
cd backend && source .venv/bin/activate
python manage.py runserver 8000
```

Terminal 2 — Next on :3000 (proxies `/api/*` → Django):

```bash
cp .env.example .env.local   # optional; API_URL defaults to localhost:8000
npm run dev
```

City pages fetch from Django when it's up; otherwise they fall back to `data/` TS modules.

### Production (Django serves static Next + API)

```bash
npm run build:django          # writes to out/
cd backend && python manage.py collectstatic --noinput
gunicorn knk.wsgi:application
```

Site root = Next static pages. `/api/*` = Django REST. `/admin/` = Django admin.

Set `NEXT_PUBLIC_API_URL` empty in the build so the browser calls same-origin `/api`.

Use `lib/api.ts` for client mutations (reviews, orders, reservations):

```ts
import { knkApi } from "@/lib/api";
const menu = await knkApi.menu("thane");
```

## Seed data

`python manage.py seed_knk` imports from `data/menus/*.ts` (same source as the Next.js site).

Use `--reset` to wipe and re-import.
