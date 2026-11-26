# KNK Customer UI — design tokens (Stitch-compatible)

Extracted from the live Next.js site for future `stitch-design` sync.

## Colors
- **berry** `#8B2942` — nav, primary brand
- **mango** `#E8A838` — accents, CTAs, stars
- **paper** `#F5F0E8` — light surfaces, account dashboard
- **ink** `#1C1917` — text on light, login dark bg

## Typography
- **Display:** Anton — uppercase headlines
- **Body:** Inter
- **Mono:** JetBrains Mono — labels, nav, status pills

## Patterns
- Sticky berry nav with mango active state
- Account shell: berry header + paper body + shadow cards (`4px 4px` offset)
- Mobile bottom tab bar on account routes
- Status pills: mango = success, berry = error, ink/5 = in-progress

## Screens
- `/account/login` — split hero + form (login | sign up)
- `/account` — stats + recent orders
- `/account/orders` — order cards with line items
- `/account/payments` — Swiggy-style ledger
- `/admin/login` — dark ink control room login
- `/admin/dashboard` — revenue stats, branch breakdown, recent orders
- `/admin/branches` — city toggles (open/closed, GST)
- `/admin/orders` — all orders table with status pills
