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
