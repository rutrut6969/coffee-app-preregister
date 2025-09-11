# Serge Coffee App — Server (Pre-Registration Backend)

Backend for the pre-registration + donations flow of the **Serge Coffee App**.  
Built with **Node/Express**, **TypeScript**, **Prisma** (PostgreSQL), and **cookie-based JWT** auth.

---

## ✨ Overview

This service powers:
- **Pre-launch user collection** (pre-registration) *(routes WIP)*
- **Authentication** (login / refresh / logout / `me`)
- **Donations (MVP)** — create donation intents (Stripe checkout wiring next)
- **Health checks** and foundational middleware (security, CORS, rate limiting, logging)

---

## ✅ What’s Done (as of this commit)

- **Server foundation**
  - Express app with `helmet`, `cors`, `compression`, `cookie-parser`, and `express-rate-limit`
  - Centralized error handler, graceful shutdown, `x-request-id` logging via **pino**
- **Prisma + DB**
  - PostgreSQL datasource using:
    - `PRISMA_DATABASE_URL` (pooled / runtime)
    - `DATABASE_URL` (direct / migrations)
    - `SHADOW_DATABASE_URL` (direct / **separate** shadow DB/branch)
  - Migrations + Prisma Client generation working locally
- **Auth (cookie-based JWT)**
  - `POST /api/auth/login` — email/username + password
  - `POST /api/auth/refresh` — rotates refresh → new access
  - `POST /api/auth/logout` — clears cookies, bumps token version
  - `GET  /api/me` — current user (requires auth)
- **Donations (MVP)**
  - `POST /api/donations/checkout` — creates a `DonationIntent` under logged-in user
  - `GET  /api/donations/mine` — lists a user’s donation intents
  - Stripe Checkout + Webhook stubs planned (not yet mounted)
- **Health**
  - `GET /health` — DB ping (`SELECT 1`)
  - `GET /` — `{ ok: true }`

---

## ⏭️ To-Do / Planned

- **Pre-registration module**
  - DTOs (Zod), service (create/verify/availability), controllers, routes
  - Email verification (provider: Resend/Postmark/SendGrid) with hashed tokens
- **Admin system**
  - `UserRole` enum (`USER`/`ADMIN`), seed first admin, `requireAdmin` middleware
  - Admin APIs: list/search pre-regs, edit limited fields, metrics/analytics
- **Stripe integration**
  - Checkout Session creation (donation)
  - Webhook handler (signature verification, idempotency, update `DonationIntent.status`)
- **Metrics endpoints**
  - Overview totals, signups by day, donations by day, top roasters/brewing prefs
- **Hardening**
  - Per-route rate-limit for `/auth/login`, `/auth/refresh`, `/preregistrations`, `/verify-email`
  - Audit log for admin actions
  - Narrow CORS to known origins in prod

---

## ☑️ Progress Checklist

### Completed
- [x] Express app, security middleware, JSON body parsing
- [x] Cookie parsing + request logging (pino)
- [x] Prisma configured with pooled/direct/shadow URLs
- [x] Auth routes: login / refresh / logout / me
- [x] Donations routes: checkout (MVP) / mine
- [x] Health routes
- [x] TypeScript + tsx dev workflow

### Incomplete
- [ ] Pre-registration routes (create/verify/availability)
- [ ] Email sending (verification & password reset)
- [ ] Admin role + seed + `requireAdmin`
- [ ] Admin analytics APIs
- [ ] Stripe Checkout + webhook
- [ ] Tight per-route rate limits
- [ ] CI/CD scripts for `prisma migrate deploy` on Vercel

---

## 📁 Project Structure

```
server/
  prisma/
    schema.prisma
    migrations/                # created after first migrate
    seed.ts                    # optional: seeds first admin when configured
  src/
    app.ts
    server.ts
    logger.ts
    config/
      env.ts
    db/
      prisma.ts
    middleware/
      validate.ts
      requireAuth.ts
      requireAdmin.ts          # used when admin is enabled
    modules/
      auth/
        dto.ts
        tokens.ts
        cookies.ts
        controllers.ts
        routes.ts
      donations/
        dto.ts
        controllers.ts
        routes.ts
        stripe.ts              # webhook stub (not mounted yet)
      prereg/                  # (to be implemented next)
        dto.ts
        service.ts
        controllers.ts
        routes.ts
```

---

## 🔐 Environment Variables

Create `/server/.env` locally (or pull from Vercel: `vercel env pull .env --environment=development`).

```env
# Prisma DB connections
PRISMA_DATABASE_URL=prisma+postgres://accelerate.prisma-data.net/?api_key=...
DATABASE_URL=postgresql://USER:ENCODED_PASS@HOST:5432/MAIN_DB?sslmode=require
SHADOW_DATABASE_URL=postgresql://USER:ENCODED_PASS@HOST:5432/SHADOW_DB?sslmode=require

# JWT auth
JWT_ACCESS_SECRET=<64+ hex chars>       # node -e "console.log(require('crypto').randomBytes(32).toString('hex'))"
JWT_REFRESH_SECRET=<128+ hex chars>     # node -e "console.log(require('crypto').randomBytes(64).toString('hex'))"
ACCESS_TOKEN_TTL=15m
REFRESH_TOKEN_TTL=7d

# Optional (for email + links later)
APP_URL=http://localhost:5173
EMAIL_FROM=hello@example.com

# Optional admin seeding (when enabled)
# ADMIN_EMAIL=you@example.com
# ADMIN_PASSWORD=super-long-random
```

> **Notes**
> - `DATABASE_URL` and `SHADOW_DATABASE_URL` must point to **different** DBs/branches.
> - URL-encode special characters in passwords for connection strings.
> - For Windows + `bcrypt` build issues, use `bcryptjs` (drop-in).

---

## 🧰 Scripts

Add/verify these in `/server/package.json`:

```json
{
  "scripts": {
    "dev": "tsx watch ./src/server.ts",
    "build": "tsc -p tsconfig.json",
    "start": "node dist/server.js",
    "prisma:studio": "prisma studio",
    "migrate:dev": "prisma migrate dev",
    "migrate:deploy": "prisma migrate deploy",
    "db:reset": "prisma migrate reset --force",
    "db:seed": "prisma db seed"
  }
}
```

If using `prisma/seed.ts`:
```json
{
  "prisma": { "seed": "tsx prisma/seed.ts" }
}
```

---

## 🚀 Local Development

> Run all commands from `/server`.

1) **Install**
```bash
npm i
```

2) **Validate Prisma + generate client**
```bash
npx prisma format
npx prisma validate
npx prisma generate
```

3) **Migrate the DB**
```bash
# Creates migration based on schema changes and applies to your dev DB
npx prisma migrate dev --name init
```

4) **Run the server**
```bash
npm run dev
# http://localhost:3001/health -> { "ok": true }
```

5) **Prisma Studio (optional)**
```bash
npx prisma studio
```

---

## 🔌 API Summary (MVP)

### Auth
- **POST** `/api/auth/login`  
  Body: `{ "emailOrUsername": "john", "password": "..." }` → sets `access_token` & `refresh_token` cookies
- **POST** `/api/auth/refresh`  
  Uses `refresh_token` cookie → rotates both cookies
- **POST** `/api/auth/logout` (auth)  
  Clears cookies and invalidates existing tokens
- **GET** `/api/me` (auth)  
  Returns `{ me: { id, email, username, emailVerifiedAt } }`

### Donations
- **POST** `/api/donations/checkout` (auth)  
  Body: `{ "amountCents": 500 }` → creates `DonationIntent` (Stripe wiring next)
- **GET** `/api/donations/mine` (auth)  
  Returns a user’s donation intents

### Health
- **GET** `/health` → `{ ok: true }`
- **GET** `/` → `{ ok: true }`

---

## 🧪 Pre-Registration Module (Next Up)

Planned routes:
- **POST** `/api/preregistrations` — create pre-reg user (hash password, store verification token hash, send email)
- **POST** `/api/verify-email` — consume token, mark verified
- **GET** `/api/availability?email=&username=` — check uniqueness

Implementation notes:
- Use **Zod** DTOs for validation.
- Store **hashed** verification tokens (`sha256`), never plaintext.
- Expire tokens (e.g., 24h). On verify, clear token & mark `emailVerifiedAt`.

---

## 👮 Admin (Planned)

- Add Prisma `enum UserRole { USER, ADMIN }` and `role` field to `PreRegistrationUser`
- Seed first admin via `ADMIN_EMAIL`/`ADMIN_PASSWORD`
- Add `requireAdmin` middleware and mount under `/api/admin`
- Initial endpoints:
  - `GET /api/admin/preregistrations` (filters + pagination)
  - `GET /api/admin/donations`
  - `GET /api/admin/metrics/*` (overview, preferences, donations)

---

## 🛡️ Security & Ops Notes

- Keep JWT secrets long and random; never commit `.env`
- Prefer **Node.js runtime** (not Edge) on Vercel for Prisma
- In production deploys, run `prisma migrate deploy` (not `migrate dev`)
- Tighten CORS origins to your known client domains
- Add per-route rate-limits for sensitive endpoints
- Consider an audit log for admin actions

---

## 🪓 Troubleshooting

- **“@prisma/client did not initialize yet”** → run `npx prisma generate` in `/server` (ensure schema path is correct)
- **Shadow DB errors** → ensure `SHADOW_DATABASE_URL` points to a **different** DB/branch that actually exists
- **P1013 invalid URL** → URL-encode your DB password
- **bcrypt build errors (Windows)** → use `bcryptjs` as a drop-in
- **JWT typings errors** → use typed secrets and numeric TTLs in `tokens.ts`

---

## 📌 License

Private — © Rutledge Technologies. All rights reserved.
