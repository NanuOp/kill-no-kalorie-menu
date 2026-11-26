# KNK Compact Context (zap-generated 2026-06-23)

## context_KNK_website.md
# KillNoKalorie (KNK) — Website Project Context

## Brand Overview

**Brand Name:** Kill No Kalorie (KNK)  
**Tagline concept:** "A place where we value the most beautiful thing amidst us — FOOD!"  
**Founders:** Two brothers who are also food bloggers — "We don't just look similar, we love to serve with the same enthusiasm."  
**Website:** www.killnokalorie.com  
**Franchise email:** killnokalorie@gmail.com  
**Franchise phone:** 8082160869 / 8879404213  
**Online presence:** Available on Zomato and Swiggy

---

## Locations

| Branch | City | Key Contact |
|--------|------|-------------|
| Nungambakkam | Chennai | +91 73050 26217 / @killnokalorie_nungambakkam |
| Thane | Mumbai region | 8082160869 / 8879404213 |
| Gandhidham | Gujarat | 8082160869 / 8879404213 |

> **Note for LLM/developer:** The source document describes the Chennai branch as the "main" menu (Aug 2025). Thane and Gandhidham menus share a near-identical structure with different pricing.

---

## Website Vision

### Concept
A **scroll-driven, story-based journey across India** — the user travels from city to city as they scroll, with the menu and visual identity transforming at each location.

### Tech Stack
- **Frontend:** HTML, CSS, GSAP ScrollTrigger, Three.js (or React Three Fiber)
- **Media:** Google Whisk (image generation) + Google Veo (video generation) for dish visuals and cafeteria ambiance — dish photos also sourced from local PC
- **Backend:** Django + PostgreSQL
- **Dynamic data:** AJAX / Fetch API for menu filtering, reviews, branch info
- **Admin:** Add/edit menu items, prices, view orders

### Responsive & Mobile Strategy
- **Dual experience:** Full immersive 3D scroll journey on desktop; smooth, fast, touch-optimized experience on mobile — both feel premium, not one degraded from the other
- **Mobile layout:** Vertical single-column scroll; city sections stack naturally; zig-zag becomes a top-to-bottom flow with animated city cards
- **Touch gestures:** Swipe-friendly menu category tabs, tap-to-expand dish cards, pull-to-refresh on order tracking
- **Performance on mobile:** Lazy-load images, skip heavy Three.js on low-end devices (use CSS/SVG fallback animations), compress Veo videos to WebM with poster frames
- **No horizontal scroll** anywhere on mobile
- **Font sizes & tap targets:** Minimum 44px tap targets, readable typography at all viewport widths
- **Bottom nav bar on mobile** for key actions: Menu, Order, Reserve, Contact
- **PWA-ready:** Installable on home screen, offline menu browsing via service worker cache

### Page Flow
```
Hero (animated)
  ↓
India Route (animated travel path)
  ↓
Mumbai / Thane Section (zig-zag layout)
  ↓
Gandhidham Section
  ↓
Chennai / Nungambakkam Section
  ↓
Unified Cafeteria Experience
  ↓
Customer Reviews
  ↓
Contact + Interactive India Map
  ↓
Footer
```

### Scroll Animation Concept
A glowing dot travels a zig-zag India route:
```
Mumbai ●
        ↘
          ● Gandhidham
        ↙
Chennai ●
```

### Layout Per City
- 60% visual (city skyline / cafeteria render / map)
- 40% information (branch manager, special dishes, timings, ratings, reviews)
- Alternating left/right between cities

---

## Policy Rules (apply across all branches unless noted)

- **Payment:** Cash, Card, UPI only — NO Zomato Gold / Swiggy Dineout
- **GST:** 5% applicable (Chennai menu explicitly; Thane/Gandhidham marked "exclusive of GST")
- **Order cancellation:** Not allowed once placed
- **Preparation time:** Minimum 20 minutes
- **Availability:** Items subject to availability
- **Packaging:** Additional charges apply
- **Cheesecake (1kg / 500g):** 24-hour advance order required
- **Outdoor parties:** 1 week advance booking
- **Indoor private parties:** 2 days advance booking
- **Combos:** Serves one; takeaway not available

---

## Menu — Chennai / Nungambakkam (Main Menu, Aug 2025)
*(Prices include 5% GST)*

### Tiny Plates
| Item | Price |
|------|-------|
| Onion Rings | ₹195 |
| Cheese Corn Balls | ₹210 |
| Nachos with Cheese Sauce | ₹215 |
| Baked Mushroom | ₹225 |
| Jalapeno Cheese Poppers | ₹210 |
| Classic Jacket Potatoes | ₹245 |
| Loaded Nachos | ₹255 |
| Mac & Cheese Balls with Gravy | ₹240 |
| Falafel with Gravy | ₹240 |

### Breads
| Item | Price |
|------|-------|
| Classic Garlic Bread | ₹130 |
| Cheesy Garlic Bread | ₹160 |
| Veggie Cheese Garlic Bread | ₹179 |
| Melting Cheese Garlic Bread | ₹215 |
| Lehsuni Paneer Garlic Bread | ₹215 |
| Classic Bruschetta | ₹199 |
| Japanese Cheese Bun | ₹155 |
| Cajun Spicy Bruschetta | ₹240 |
| Cheese Chilli Toast | ₹225 |
| Pull Apart Garlic Loaf | ₹349 |
- Add-on veggie: ₹49 | Extra cheese: ₹40 | Extra dip: ₹30

### Fries
| Item | Price |
|------|-------|
| Classic | ₹140 |
| Peri Peri | ₹159 |
| Fries with Cheese Sauce | ₹210 |
| Truffle Fries | ₹380 |
| Junkie Mod | ₹255 |
| Paneer Makhani Fries | ₹259 |
| Fiery Hot | ₹229 |
| Chilli Garlic | ₹219 |
| KNK Loaded | ₹269 |
| Spicy Wedges | ₹219 |

### Big Plates
| Item | Price |
|------|-------|
| KNK Platter | ₹299 |
| Cheese Fondue | ₹299 |
| Spicy Paprika Fondue | ₹315 |
| Chocolate Fondue | ₹289 |
- Extra fondue sauce: ₹50 | Extra cheese: ₹40 | Extra dip: ₹30

### Pizza (thin crust, handmade base)
| Item | Price |
|------|-------|
| Margherita | ₹245 |
| Julia Robert | ₹299 |
| Fantasy | ₹259 |
| Sab ka Baap 🌶️🌶️ | ₹275 |
| Spicy Mac and Cheese | ₹299 |
| Exotica Veg | ₹299 |
| Creamy Mushroom | ₹265 |
| Truffle | ₹360 |
| Sicilia | ₹260 |
| Paneer Bhut Jolokia | ₹269 |
| Spicy Hot Veg | ₹285 |
| China Valley | ₹280 |
| Burnt Garlic | ₹250 |
| Peri Peri Paneer | ₹259 |
| Paneer Barbeque | ₹260 |
| Paneer Makhani | ₹285 |
| Pesto Lime Paneer | ₹260 |
- Extra cheese: ₹40 | Add-on veggie: ₹49 | Cheese burst add-on: ₹95

### Pasta
| Item | Price |
|------|-------|
| Classic Mac and Cheese | ₹250 |
| Marinara | ₹259 |
| Alfredo | ₹259 |
| Arabiata | ₹249 |
| Mixed Sauce | ₹259 |
| Chilli Lime Pesto | ₹265 |
| Paneer Makhani | ₹265 |
| Baked Mac and Cheese | ₹275 |
| Baked Alfredo | ₹285 |
| Spicy Baked Mac & Cheese | ₹299 |
| Baked Truffle Pesto | ₹390 |
| Paneer Makhani Mac & Cheese | ₹279 |

### Burgers
| Item | Price |
|------|-------|
| Classic Veg | ₹175 |
| Classic American Blast | ₹215 |
| Barbeque Paneer | ₹215 |
| Mushroom | ₹185 |
| Spicy Paneer | ₹215 |
| Veg Schezwan | ₹215 |
| Peri Peri Paneer | ₹215 |
| Cheese Paneer | ₹275 |
| Falafel | ₹215 |

### Grilled Sandwiches
| Item | Price |
|------|-------|
| Paneer Tikka | ₹215 |
| Cheese Pull | ₹185 |
| Nutella Marshmallow | ₹195 |
| Paneer Schezwan | ₹215 |
| Melting Cheese (3 layers) | ₹349 |
| Caprese | ₹219 |

### Au Gratin
| Item | Price |
|------|-------|
| Classic | ₹315 |
| Bhut Jolokia | ₹329 |

### Enchilada
| Item | Price |
|------|-------|
| Desi Paneer Makhani | ₹310 |
| Desi Exotica | ₹329 |

### Cold Coffee
| Item | Price |
|------|-------|
| Classic Cold Coffee | ₹150 |
| Hazelnut | ₹185 |
| Cheesecake | ₹185 |
| Iced Americano | ₹140 |
| Vietnamese | ₹180 |
| Irish Coffee | ₹199 |
| Caramel | ₹165 |

### Hot Chocolate
| Item | Price |
|------|-------|
| Classic | ₹170 |
| Salted Caramel | ₹189 |
| KitKat | ₹199 |
| Mexican | ₹199 |
| 70% Dark | ₹299 |
| Hazelnut Therapy Crunch | ₹249 |
| Biscoff | ₹299 |
- Add-on whipping cream: ₹30 | Add-on marshmallow: ₹30

### Mocktails
Cranapple, Berry Blast, Cucumber Blast, Kiwi Refresher, Pink Guava, Malt — all ₹189

### Shakes
| Item | Price |
|------|-------|
| Paan Mint Blast | ₹229 |
| Lotus Biscoff | ₹249 |
| Berry Oreo Cheesecake | ₹229 |
| Nutella | ₹219 |
| Rose Lychee | ₹229 |
| Belgian Chocolate | ₹219 |
| Strawberry Banana | ₹229 |
| Brownie Blast | ₹219 |

### Iced Tea
Lemon, Peach — ₹150 | Elderflower, Cucumber Mint Masala — ₹160

### Slushies
Lychee with a Twist, Kiwi Elderflower, Spicy Guava — all ₹109

### Baked Egg-Free Cheesecake
| Item | Price |
|------|-------|
| Classic | ₹269 |
| Nutella | ₹319 |
| Milk & White Chocolate | ₹319 |
| Hot Chocolate Shot | ₹329 |
| Lotus Biscoff | ₹319 |
| Lotus Biscoff Cinnamon | ₹329 |
| Blueberry | ₹319 |
| Red Cherry | ₹319 |
| Nutella Ferrero Rocher | ₹369 |
| KitKat | ₹309 |
| Mango | ₹319 |
> 1kg/500g orders: 24 hours advance notice required

### Eggless Waffles (2 pieces with vanilla ice cream)
KitKat ₹239 | Triple Chocolate ₹249 | Mango Cherry ₹275 | Nutella Ferrero Rocher ₹295 | Blueberry ₹275 | Nutella ₹249 | Lotus Biscoff ₹265 | Milk Chocolate with Crunchy Hazelnut ₹265

### Desserts
Sizzling Black Magic ₹249 | Deep Fried Oreo with Ice Cream ₹199

### Freakshakes
Boy Shake ₹309 | KNK Special ₹309

### KNK Combos
| Combo | Price |
|-------|-------|
| Cheese Chilli Toast + Cucumber Blast | ₹239 |
| Peri Peri Fries + Hazelnut Cold Coffee | ₹239 |
| Maggi + Fries + Lemon Ice Tea | ₹269 |
| Nachos + Peach Ice Tea | ₹259 |
| Alfredo Pasta + Cold Coffee | ₹299 |
| Veg Burger + Nutella Shake | ₹299 |
> Serves one. No takeaway on combos.

---

## Menu — Thane Branch
*(Prices exclusive of GST — slightly lower than Chennai)*

**Key differences / exclusive items:**
- Garlic Podi Fries ₹179 (South Indian twist — malgapodi)
- Creamy Mushroom Fries ₹232
- Chatpata Peri Peri Fries ₹165
- Cheesy Chipotle Fries ₹175
- Mac and Cheese Fries ₹259
- Barbeque Fries ₹165 | Tandoori Mayo Fries ₹165
- Garlic Fries ₹187
- Double Decker Burger ₹235
- Maggi Pizza ₹240
- 3 Cheese Pizza | All in 1 Pizza
- Smokey Peri Peri Garlic Bread ₹250 | Makhani Melting Cheese Garlic Bread ₹250
- Catalan Bread with Mushroom/Jalapenos ₹170
- Paneer Makhani Pasta ₹265 | Paneer Makhani Mac & Cheese ₹270
- Baked Truffle Parmesan Mac & Cheese ₹390 | Baked Truffle Pesto ₹390
- Desi Paneer Mushroom Enchilada ₹275
- Mac & Cheese Sandwich ₹215 | Cheese Chilly Corn Sandwich ₹210
- Tomato Basil Sandwich ₹230 | Smokey Peri Peri Paneer Sandwich ₹215
- Melting Cheese Sandwich ₹325 (3-layer)
- Classic Au Gratin ₹295 | Bhut Jolokia Au Gratin
- Large shake menu: Bourbon, Parle G, Sneaker, Salted Caramel, Bournvita, Zubaan Keshari, Coke Float, Chococoffee, Banana Caramel, Chocomint, Vanilla Creme Brulee
- Mocktails: Mint Mojito, Green Apple Mojito, Watermelon Mojito, Blue Lagoon, Kala Khatta, Kaffir Lime, Passion Energizer, Punjabi Power, Bubble Gum, Ginger Jalwa, Paan Pasand, Berry Peach, Brazilian Lemonade, Berry Apricot
- Large cheesecake range: NY Style, Maltesers, Reese's, Quadratini, White Chocolate Cinnamon + more waffles: Reese's, Oreo's with Milk Choc, Milk Choc Peppermint, Peanut Butter Classic

---

## Menu — Gandhidham Branch
*(Prices exclusive of GST — slightly higher than Thane on many items)*

**Key differences / exclusive items:**
- All Thane items +
- Jamun Kala Khatta ₹175 | Clear Mint Lime ₹175 | Lychee Rose ₹175
- Guava Chilli ₹175 | Mango Passion ₹175 | Lychee Lemon Lemongrass ₹175
- Dal Makhani Fondue ₹374 (unique to Gandhidham)
- Smokey Peri Peri Pizza ₹265 (exclusive)
- Truffle Parmesan Fries ₹395 (vs ₹380 Chennai)

---

## Dietary / Accessibility Flags
- **J** = Jain available
- 🌶️ = Spicy
- 🌶️🌶️ = Extreme Spicy
- ⭐ = Must Try
- **All cheesecakes and waffles are egg-free**
- Entire menu appears to be **vegetarian** (no meat items found across all three branches)

---

## Media & Visual Generation Notes (for Whisk/Veo)

### Dishes to prioritize for AI image generation (Whisk)
High-visual-impact items for hero cards:
- Pull Apart Garlic Loaf
- Cheese Fondue / Chocolate Fondue
- KNK Loaded Fries
- Truffle Fries
- Nutella Ferrero Rocher Cheesecake
- Lotus Biscoff Waffle
- Freakshakes (Boy Shake, KNK Special)
- Sizzling Black Magic (dessert)
- Bhut Jolokia Au Gratin
- Enchiladas

### Videos to generate (Veo)
- Cheese pull from sandwich / pizza
- Fondue dip sequence
- Freakshake pour
- Waffle steam rising
- Barista making cold coffee

### Per-city visual identity suggestions
| City | Vibe | Visual Reference |
|------|------|-----------------|
| Chennai / Nungambakkam | Urban café, South Indian energy | Filter coffee steam, auto-rickshaw, rain |
| Thane / Mumbai | Fast-paced, cosmopolitan | Night skyline, sea link, monsoon |
| Gandhidham | Desert warmth, Gujarati roots | Salt flats, earthy tones, local textiles |

---

## AJAX Endpoints (suggested)
```
GET  /api/branch/{city}          → rating, timings, specials
GET  /api/menu?category={cat}    → filtered menu items
GET  /api/menu?branch={city}     → branch-specific menu
POST /api/reviews                → submit review
GET  /api/search?q={query}       → search dishes
POST /api/reserve                → table reservation
POST /api/order                  → place order (server-side validated)
```

---

## Admin Panel Requirements
- Add / edit / delete menu items
- Update prices per branch
- Toggle item availability
- View and manage orders
- Upload dish images

---

## Notes for LLM Working on This Project
1. **Three separate menus with different pricing** — never mix prices across branches without specifying which branch
2. **Chennai menu has GST included; Thane and Gandhidham are exclusive of GST**
3. Source menus were OCR'd from images — some items may have minor formatting artifacts; treat prices and descriptions as approximate and flag anything unclear
4. **Dish photos exist on client's PC** — Whisk/Veo is supplemental for items without photos
5. The website is a **production SaaS product** — built for real operations across three live branches with Django backend, AJAX-driven UI, and admin panel
6. All menu items across all branches appear to be **fully vegetarian**
7. Jain options are marked J — these are already vegetarian/no-root-vegetable variants
## BUILD_LOG.md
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
## SECURITY_AUDIT.md
# Security Audit — Kill No Kalorie

**Date:** 2026-06-23  
**Phase:** Pre-production (development / staging)  
**Scope:** Full codebase (Next.js frontend + Django API)  
**Mode:** Daily audit — findings reported at ≥8/10 confidence only  

This document records known security gaps **before** go-live. Items marked P0 should be resolved before accepting real payments or public customer data at scale.

---

## Stack overview

| Layer | Technology |
|-------|------------|
| Frontend | Next.js 15, React 19, TypeScript |
| Backend | Django 5, Django REST Framework, SimpleJWT |
| Realtime | Django Channels (staff WebSockets) |
| Jobs | Celery (kitchen queue, payment verify, refunds) |
| Data | PostgreSQL (Docker) or SQLite (local dev) |
| Auth | JWT — `knk_access` (customer), `knk_staff_access` (staff/admin) |

**Trust boundaries:** public menu/search → authenticated customer cart/orders → staff kitchen → admin CRUD (mirrors Django admin).

---

## Attack surface (summary)

| Category | Count | Notes |
|----------|------:|-------|
| Public API endpoints | ~14 | Menu, search, checkout, payment confirm, register, order detail, etc. |
| Authenticated customer | ~12 | Cart, orders, payments, addresses |
| Admin-only | ~8 | Analytics, generic model CRUD |
| WebSocket | 2 | `/ws/staff/` — JWT via `?token=` |
| CI/CD workflows | 0 | None in repo |
| Container configs | 3 | `docker-compose.yml`, `backend/Dockerfile`, `Dockerfile.web` |

---

## Findings

### P0 — Fix before production

#### 1. Mock payment auto-confirms (CRITICAL)

**Confidence:** 10/10 · **Status:** Verified  
**Files:** `backend/api/tasks.py`, `backend/api/cart_views.py`, `backend/api/platform_views.py`

Payment verification marks any transaction as successful with a mock gateway ID. Cart checkout automatically queues verification; `PaymentConfirmView` is unauthenticated (`AllowAny`).

**Exploit path:**

1. Customer checks out (or guest uses legacy checkout).
2. Response includes `payment.transaction_id`.
3. `verify_payment_task` runs (auto on cart checkout, or via `POST /api/payments/confirm/`).
4. Order moves to `PAYMENT_VERIFIED` and enters the kitchen queue — **no real payment**.

**Impact:** Revenue loss; fraudulent orders; kitchen spam.

**Remediation:**

- Integrate a real gateway (Razorpay, Stripe, etc.) with **signed webhooks**.
- Remove `verify_payment_task.delay()` from cart checkout until payment is confirmed.
- Restrict payment confirmation to webhook handler or authenticated owner + gateway proof.

---

#### 2. Unauthenticated order detail — IDOR (HIGH)

**Confidence:** 10/10 · **Status:** Verified  
**File:** `backend/api/views.py` — `OrderDetailView`

`GET /api/order/{id}/` has no `permission_classes` (DRF default: `AllowAny`). Anyone can read `customer_name`, `customer_phone`, line items, and totals by enumerating IDs.

**Impact:** Customer PII leak.

**Remediation:**

- Require authentication.
- Return 404 unless `order.customer == request.user` or caller is staff/admin.

---

### P1 — Fix before or at launch

#### 3. Insecure Django defaults if env vars missing (HIGH)

**Confidence:** 9/10 · **File:** `backend/knk/settings.py`

- `SECRET_KEY` falls back to `dev-only-insecure-key`
- `DEBUG` defaults to `true`
- No production hardening block (`SECURE_SSL_REDIRECT`, HSTS, secure cookies)

**Impact:** Session/JWT forgery risk; stack traces and settings leak if mis-deployed.

**Remediation:**

- Fail startup when `SECRET_KEY` is default and `DEBUG` is false (or always in non-local).
- Set `DEBUG=false` by default in `.env.example` for production templates.
- Add a `if not DEBUG:` security settings block.

---

#### 4. Known passwords in seed command and docs (HIGH)

**Confidence:** 9/10 · **Files:** `backend/api/management/commands/seed_platform.py`, `docs/PLATFORM.md`, `docs/WALKTHROUGH.md`

Hardcoded credentials: `Drupad` / `Drupad124@`, `staff` / `knk-staff-dev`, `customer` / `knk-customer-dev`. `seed_platform` has no production guard.

**Impact:** Full admin compromise if seed runs on staging/prod or passwords are reused.

**Remediation:**

- Generate random passwords at seed time; print once to console.
- Abort `seed_platform` when `DEBUG` is false.
- Remove plaintext passwords from committed docs (reference “run seed, check console” instead).

---

### P2 — Hardening (post-MVP acceptable with awareness)

#### 5. JWT stored in localStorage (MEDIUM)

**Confidence:** 8/10 · **File:** `lib/platform/client.ts`

`knk_access` and `knk_staff_access` live in `localStorage`. Any XSS can exfiltrate tokens (12h access lifetime).

**Remediation:** httpOnly `Secure` `SameSite` cookies, shorter access TTL + refresh rotation, Content-Security-Policy headers.

---

#### 6. No rate limiting on auth endpoints (MEDIUM)

**Confidence:** 8/10 · **File:** `backend/accounts/urls.py`

Register, login, forgot-password are `AllowAny` with no DRF throttling.

**Remediation:** `AnonRateThrottle` on auth views; optional lockout after failed logins (`django-axes` or similar).

---

#### 7. Dev secrets committed in Docker env (MEDIUM)

**Confidence:** 8/10 · **File:** `backend/.env.docker`

Contains `DJANGO_SECRET_KEY=docker-dev-secret-change-me` and `postgres://knk:knk@...` referenced by `docker-compose.yml`.

**Remediation:** Commit `.env.docker.example` with placeholders; gitignore real `.env.docker`. Document rotation for any non-localhost deploy.

---

## What’s already in good shape

- `RegisterSerializer` forces `role=CUSTOMER` — no signup privilege escalation.
- Staff/admin API views use `IsStaffRole` / `IsAdminRole` consistently.
- WebSocket `StaffQueueConsumer` rejects unauthenticated and non-staff users.
- Order line pricing is validated server-side from `MenuItem` prices (client cannot set arbitrary prices).
- CORS uses an explicit origin list, not `*`.
- `.gitignore` includes `.env*` — local secrets should not be committed.

---

## Supply chain (snapshot)

| Tool | Result |
|------|--------|
| `npm audit` | 2 moderate (PostCSS via Next — dev/transitive) |
| `pip-audit` | Not run in audit session — run before deploy |
| Lockfiles | `package-lock.json` present |
| CI | No GitHub Actions / GitLab CI in project root |

---

## Pre-production checklist

Use this before pointing a real domain at the stack:

- [ ] P0: Real payment gateway + webhook verification; no mock auto-confirm
- [ ] P0: `OrderDetailView` auth + ownership check
- [ ] P1: Strong `DJANGO_SECRET_KEY`, `DEBUG=false`, HTTPS/security headers
- [ ] P1: Seed command production guard; no published default passwords
- [ ] P2: Auth rate limits
- [ ] P2: Review JWT storage strategy (cookies vs localStorage)
- [ ] Run `pip-audit` on `backend/requirements.txt`
- [ ] Confirm `.env.docker` is not used as-is on any internet-facing host

---

## Disclaimer

This audit was AI-assisted (/cso-style review). It catches common vulnerability patterns but is **not** a substitute for a professional penetration test. Before handling live payments and customer PII at scale, engage a qualified security firm for an independent assessment.

---

*Machine-readable copy: `.gstack/security-reports/2026-06-23-052319.json`*
## PLATFORM.md
# Kill No Kalorie — Enterprise Platform

Production cafeteria management stack built on the existing marketing site and Django API.

## Architecture

```
Customer / Staff / Admin (Next.js 15 + React Query)
        │  REST + WebSocket
        ▼
   Django + DRF + Channels (JWT, RBAC)
        │
   ┌────┴────┬──────────┐
   ▼         ▼          ▼
PostgreSQL  Redis    Celery workers
            │          ├─ payments queue
            │          ├─ kitchen queue
            │          ├─ notifications queue
            │          └─ refunds queue
            └── Channels (staff real-time)
```

## Roles

| Role | Login | Portal |
|------|-------|--------|
| Customer | `POST /api/auth/login/` | `/account/payments`, checkout |
| Staff | `POST /api/auth/staff/login/` | `/staff/dashboard` |
| Admin | same as staff (admin role) | `/admin/dashboard` |

## Dev credentials (after `seed_platform`)

| User | Password | Role |
|------|----------|------|
| `Drupad` | `Drupad124@` | Admin |
| `staff` | `knk-staff-dev` | Staff |
| `customer` | `knk-customer-dev` | Customer |

**Change these before production.**

## Quick start (local)

```bash
# Backend — reset DB if migrating from pre-platform sqlite
cd backend && source .venv/bin/activate
pip install -r requirements.txt
rm -f db.sqlite3   # only if fresh platform migration
python manage.py migrate
python manage.py seed_knk
python manage.py seed_platform
python manage.py runserver 8000

# Frontend
cd .. && npm install && npm run dev
```

Without Redis, Celery runs **eager** (inline) and Channels uses **in-memory** — fine for local dev.

With Docker:

```bash
docker compose up --build
# → http://localhost:8080
```

## Order lifecycle

```
Pending → Payment Verified → Preparing → Ready → Completed → Delivered
```

Checkout: `POST /api/checkout/` with optional `Idempotency-Key` header.

Payment: `POST /api/payments/confirm/` with `{ "transaction_id": "..." }`.

## Duplicate order prevention

- `Idempotency-Key` header on checkout (cached response in `IdempotencyRecord`)
- Unique `Order.idempotency_key` and `Payment.transaction_id`
- `select_for_update()` on payment confirmation
- Order `locked_at` at creation

## Key API routes

| Route | Auth | Purpose |
|-------|------|---------|
| `GET /api/search/global/` | Public | Full-text search (menu, cities, PDFs, reviews, FAQs) |
| `POST /api/checkout/` | Public | Create order + pending payment |
| `POST /api/payments/confirm/` | Public | Queue payment verification |
| `GET /api/payments/history/` | Customer JWT | Payment ledger |
| `GET /api/staff/queues/` | Staff JWT | Kitchen kanban data |
| `PATCH /api/staff/orders/{id}/status/` | Staff JWT | Advance order |
| `WS /ws/staff/?token=JWT` | Staff JWT | Real-time notifications |
| `GET /api/admin/analytics/` | Admin JWT | Revenue dashboard |

## Frontend routes

| Path | Description |
|------|-------------|
| `/search` | Global debounced search |
| `/staff/login` | Staff portal login |
| `/staff/dashboard` | Kitchen queues + WebSocket |
| `/admin/login` | Admin login |
| `/admin/dashboard` | Analytics + database index (Django admin parity) |
| `/admin/data/{app}/{model}` | List / search / add / delete any model |
| `/admin/data/{app}/{model}/{id}` | Edit record (`new` = create) |
| `/account/payments` | Customer payment history |

## Payment states

`pending` → `success` | `failed` | `refunded` | `cancelled`

Mock gateway is enabled (`gateway=mock`). Swap `api/services/payments.py` for Razorpay/Stripe in production.

## What's next (not in this pass)

- Razorpay/Stripe live integration
- PDF invoice file generation
- Customer checkout UI on city pages
- Promotion codes at checkout
- Mobile PWA offline menu
- Full admin CRUD UI (staff/customer management screens)

See also: [WALKTHROUGH.md](./WALKTHROUGH.md) for marketing site + Django join.
## GRAPH_REPORT.md
# Graph Report - .  (2026-06-23)

## Corpus Check
- Corpus is ~28,736 words - fits in a single context window. You may not need a graph.

## Summary
- 206 nodes · 277 edges · 24 communities (14 shown, 10 thin omitted)
- Extraction: 95% EXTRACTED · 5% INFERRED · 0% AMBIGUOUS · INFERRED: 15 edges (avg confidence: 0.86)
- Token cost: 0 input · 0 output

## Community Hubs (Navigation)
- [[_COMMUNITY_App Router Pages|App Router Pages]]
- [[_COMMUNITY_Dependencies & Config|Dependencies & Config]]
- [[_COMMUNITY_Indulgence Quest System|Indulgence Quest System]]
- [[_COMMUNITY_Menu List UI|Menu List UI]]
- [[_COMMUNITY_Brand & Product Vision|Brand & Product Vision]]
- [[_COMMUNITY_TypeScript Config|TypeScript Config]]
- [[_COMMUNITY_Home Page Sections|Home Page Sections]]
- [[_COMMUNITY_Menu Data & Pricing|Menu Data & Pricing]]
- [[_COMMUNITY_Root Layout & SEO|Root Layout & SEO]]
- [[_COMMUNITY_Scroll Sequence Engine|Scroll Sequence Engine]]
- [[_COMMUNITY_Loading Skeletons|Loading Skeletons]]
- [[_COMMUNITY_Quest Motion Layer|Quest Motion Layer]]
- [[_COMMUNITY_City Hero & Contact|City Hero & Contact]]
- [[_COMMUNITY_Navigation|Navigation]]
- [[_COMMUNITY_Reviews & Social Proof|Reviews & Social Proof]]
- [[_COMMUNITY_Reveal Animations|Reveal Animations]]
- [[_COMMUNITY_Frame Manifest Script|Frame Manifest Script]]
- [[_COMMUNITY_Menu Type Definitions|Menu Type Definitions]]
- [[_COMMUNITY_Tilt Card Interaction|Tilt Card Interaction]]
- [[_COMMUNITY_Footer|Footer]]
- [[_COMMUNITY_Animated Counters|Animated Counters]]

## God Nodes (most connected - your core abstractions)
1. `compilerOptions` - 15 edges
2. `useQuest()` - 9 edges
3. `scripts` - 8 edges
4. `CitySlug` - 7 edges
5. `CityMenu` - 6 edges
6. `cityList` - 4 edges
7. `City` - 4 edges
8. `levelFromXp()` - 4 edges
9. `applyAction()` - 4 edges
10. `Scroll-Driven India Journey Vision` - 4 edges

## Surprising Connections (you probably didn't know these)
- `Production Marketing Site Goal` --conceptually_related_to--> `Kill No Kalorie Brand`  [INFERRED]
  docs/BUILD_LOG.md → context_KNK_website.md
- `City Pages /thane /gandhidham /chennai` --conceptually_related_to--> `Three Branch Locations`  [INFERRED]
  docs/BUILD_LOG.md → context_KNK_website.md
- `Framer Motion` --conceptually_related_to--> `Indulgence Quest Gamification`  [INFERRED]
  README.md → docs/BUILD_LOG.md
- `GSAP ScrollTrigger` --conceptually_related_to--> `Scroll-Driven India Journey Vision`  [INFERRED]
  docs/BUILD_LOG.md → context_KNK_website.md
- `No Backend Marketing Architecture` --conceptually_related_to--> `Django PostgreSQL Backend Vision`  [INFERRED]
  docs/BUILD_LOG.md → context_KNK_website.md

## Import Cycles
- None detected.

## Hyperedges (group relationships)
- **Three Branch Menu Sources** — main_menu_knk_aug2025_chennai_nungambakkam, menu_knk_thane_2024_1_thane_branch_menu, menu_knk_ganhdidham_gandhidham_branch_menu [EXTRACTED 1.00]
- **Client-Requested UI Removals** — docs_build_log_maps_scroll_removed, docs_build_log_hero_emojis_removed, docs_build_log_quest_badge_emojis_removed, docs_build_log_menu_prices_stripped [EXTRACTED 1.00]
- **Implemented Marketing Site Stack** — readme_nextjs_14_app_router, docs_build_log_tailwind_css, docs_build_log_gsap_scrolltrigger, readme_framer_motion, docs_build_log_typescript_data_modules, docs_build_log_no_backend_architecture [EXTRACTED 1.00]

## Communities (24 total, 10 thin omitted)

### Community 0 - "App Router Pages"
Cohesion: 0.12
Nodes (12): CityPage(), generateMetadata(), isCitySlug(), openingHours24, CityContact(), Footer(), cities, cityList (+4 more)

### Community 1 - "Dependencies & Config"
Cohesion: 0.08
Nodes (25): dependencies, framer-motion, gsap, next, react, react-dom, devDependencies, autoprefixer (+17 more)

### Community 2 - "Indulgence Quest System"
Cohesion: 0.14
Nodes (17): QuestContext, QuestContextValue, Toast, applyAction(), AwardResult, BadgeId, BADGES, EMPTY (+9 more)

### Community 3 - "Menu List UI"
Cohesion: 0.18
Nodes (11): CategoryModal(), stripPrices(), CityMenu, CitySlug, MenuCategory, MenuFlags, MenuItem, chennaiMenu (+3 more)

### Community 4 - "Brand & Product Vision"
Cohesion: 0.13
Nodes (19): Kill No Kalorie Brand, Per-City Visual Identity, KNK Website Project Context, Scroll-Driven India Journey Vision, Three Branch Locations, Kill No Kalorie Build Log, City Pages /thane /gandhidham /chennai, GSAP ScrollTrigger (+11 more)

### Community 5 - "TypeScript Config"
Cohesion: 0.11
Nodes (18): compilerOptions, allowJs, esModuleInterop, incremental, isolatedModules, jsx, lib, module (+10 more)

### Community 6 - "Home Page Sections"
Cohesion: 0.14
Nodes (12): HomeSections(), Season, seasonalItems, signatures, MenuList(), BASE, Manifest, PizzaScroll() (+4 more)

### Community 7 - "Menu Data & Pricing"
Cohesion: 0.31
Nodes (10): Branch-Specific Menu Pricing, Menu Prices Stripped from UI, Structured Menu System, TypeScript Data Modules, Chennai Nungambakkam Main Menu Aug 2025, Chennai Nungambakkam Menu, Gandhidham Branch Menu, Gandhidham Branch Menu (+2 more)

### Community 8 - "Root Layout & SEO"
Cohesion: 0.29
Nodes (5): anton, inter, jetbrains, metadata, ScrollProgress()

### Community 9 - "Scroll Sequence Engine"
Cohesion: 0.33
Nodes (3): Manifest, Props, RenderProps

### Community 11 - "Quest Motion Layer"
Cohesion: 0.50
Nodes (4): Indulgence Quest Gamification, Quest Badge Emojis Replaced, Quest localStorage State, Framer Motion

## Knowledge Gaps
- **73 isolated node(s):** `openingHours24`, `inter`, `anton`, `jetbrains`, `metadata` (+68 more)
  These have ≤1 connection - possible missing edges or undocumented components.
- **10 thin communities (<3 nodes) omitted from report** — run `graphify query` to explore isolated nodes.

## Suggested Questions
_Questions this graph is uniquely positioned to answer:_

- **Why does `useQuest()` connect `Home Page Sections` to `Indulgence Quest System`, `Menu List UI`?**
  _High betweenness centrality (0.013) - this node is a cross-community bridge._
- **Why does `CitySlug` connect `Menu List UI` to `App Router Pages`, `Home Page Sections`?**
  _High betweenness centrality (0.008) - this node is a cross-community bridge._
- **What connects `openingHours24`, `inter`, `anton` to the rest of the system?**
  _77 weakly-connected nodes found - possible documentation gaps or missing edges._
- **Should `App Router Pages` be split into smaller, more focused modules?**
  _Cohesion score 0.11576354679802955 - nodes in this community are weakly interconnected._
- **Should `Dependencies & Config` be split into smaller, more focused modules?**
  _Cohesion score 0.07692307692307693 - nodes in this community are weakly interconnected._
- **Should `Indulgence Quest System` be split into smaller, more focused modules?**
  _Cohesion score 0.1383399209486166 - nodes in this community are weakly interconnected._
- **Should `Brand & Product Vision` be split into smaller, more focused modules?**
  _Cohesion score 0.1286549707602339 - nodes in this community are weakly interconnected._
## Obsidian key notes
### KNK Website Project Context
---
source_file: "context_KNK_website.md"
type: "document"
community: "Community 4"
tags:
  - graphify/document
  - graphify/EXTRACTED
  - community/Community_4
---

# KNK Website Project Context

## Connections
- [[Kill No Kalorie Brand]] - `references` [EXTRACTED]
- [[Scroll-Driven India Journey Vision]] - `references` [EXTRACTED]
- [[Three Branch Locations]] - `references` [EXTRACTED]

#graphify/document #graphify/EXTRACTED #community/Community_4
### Kill No Kalorie Build Log
---
source_file: "docs/BUILD_LOG.md"
type: "document"
community: "Community 4"
tags:
  - graphify/document
  - graphify/EXTRACTED
  - community/Community_4
---

# Kill No Kalorie Build Log

## Connections
- [[Next.js 14 App Router]] - `references` [EXTRACTED]
- [[Production Marketing Site Goal]] - `references` [EXTRACTED]

#graphify/document #graphify/EXTRACTED #community/Community_4
### Django PostgreSQL Backend Vision
---
source_file: "context_KNK_website.md"
type: "concept"
community: "Community 15"
tags:
  - graphify/concept
  - graphify/INFERRED
  - community/Community_15
---

# Django PostgreSQL Backend Vision

## Connections
- [[No Backend Marketing Architecture]] - `conceptually_related_to` [INFERRED]

#graphify/concept #graphify/INFERRED #community/Community_15
### Indulgence Quest Gamification
---
source_file: "docs/BUILD_LOG.md"
type: "concept"
community: "Community 11"
tags:
  - graphify/concept
  - graphify/EXTRACTED
  - community/Community_11
---

# Indulgence Quest Gamification

## Connections
- [[Framer Motion]] - `conceptually_related_to` [INFERRED]
- [[Quest Badge Emojis Replaced]] - `rationale_for` [EXTRACTED]
- [[Quest localStorage State]] - `conceptually_related_to` [EXTRACTED]

#graphify/concept #graphify/EXTRACTED #community/Community_11
### PizzaScroll GSAP Hero
---
source_file: "docs/BUILD_LOG.md"
type: "concept"
community: "Community 4"
tags:
  - graphify/concept
  - graphify/EXTRACTED
  - community/Community_4
---

# PizzaScroll GSAP Hero

## Connections
- [[Floating Hero Emojis Removed]] - `conceptually_related_to` [INFERRED]
- [[GSAP ScrollTrigger]] - `conceptually_related_to` [EXTRACTED]
- [[Home Page Editorial Journey]] - `references` [EXTRACTED]
- [[Pizza Hero Frame Sequence]] - `conceptually_related_to` [INFERRED]

#graphify/concept #graphify/EXTRACTED #community/Community_4
### Quest Badge Emojis Replaced
---
source_file: "docs/BUILD_LOG.md"
type: "rationale"
community: "Community 11"
tags:
  - graphify/rationale
  - graphify/EXTRACTED
  - community/Community_11
---

# Quest Badge Emojis Replaced

## Connections
- [[Indulgence Quest Gamification]] - `rationale_for` [EXTRACTED]

#graphify/rationale #graphify/EXTRACTED #community/Community_11
### City Reviews Above Menu
---
source_file: "docs/BUILD_LOG.md"
type: "concept"
community: "Community 20"
tags:
  - graphify/concept
  - graphify/EXTRACTED
  - community/Community_20
---

# City Reviews Above Menu

#graphify/concept #graphify/EXTRACTED #community/Community_20
