# Pre-Registration (Monorepo) — README

> **Goal:** Launch a lightweight pre-registration + donations site to collect early users and preferences for the Serge Coffee App. Keep it minimal, secure, and easy to migrate into the full app later.

---

## 0) Project Layout

```
.
├─ client/                 # React app (you design the UI)
│  └─ src/...
├─ server/                 # Node API + Prisma
│  ├─ prisma/              # schema, migrations, seed
│  └─ src/...
└─ README.md               # this file
```

- **DB**: PostgreSQL (recommended)
- **ORM**: Prisma
- **Auth now**: basic prereg (store hashed password) + email verification
- **Payments (later)**: Stripe for donations

---

## 1) Environment Variables

**/server/.env**
```
DATABASE_URL=postgresql://USER:PASSWORD@HOST:PORT/DB?schema=public
PORT=4000
NODE_ENV=development
JWT_SECRET=change-me
MAIL_FROM=hello@example.com
MAIL_TRANSPORT=...          # SMTP/Sendgrid/etc.
# (later)
STRIPE_SECRET_KEY=sk_live_...
STRIPE_WEBHOOK_SECRET=whsec_...
```

**/client/.env**
```
VITE_API_URL=http://localhost:4000
```

---

## 2) Data You’ll Collect (MVP)

**Required**
- `email` (unique)
- `username` (unique, public handle later)
- `password` (store **hash** only)
- Consent: `agreeToTerms`, `agreeToPrivacy`, `marketingOptIn` (separate)

**Coffee Profile (optional but useful for early personalization)**
- `favoriteCoffeeBrand` (free text)
- `preferredBrewingTypes` (multi-select: Drip, Pour-over, French Press, Espresso, AeroPress, Moka, Chemex, Cold Brew, Siphon)
- `preferredRoastingCompanies` (free text or tag list)
- `grindPreference` (Whole Bean, Pre-ground: Extra-fine, Fine, Medium, Medium-Coarse, Coarse)
- `roastLevel` (Light, Medium, Medium-Dark, Dark)
- `packageSizeInterest` (12, 16, 24, 32, 48, 64 oz)
- `subscriptionInterest` (Weekly, Biweekly, Monthly, Not sure)
- `tasteNotesLiked` (chips/tags: Chocolate, Citrus, Floral, Berry, Nutty, Caramel, Spice, Earthy)
- `caffeinePreference` (Regular, Half-caf, Decaf)

**Operational (helps launch planning)**
- `country` (for shipping feasibility)
- `stateOrRegion`
- `referralSource` (Friend, Social, Ad, Blog, Other)
- `notes` (free text)
- `deviceTimeZone` (autofill client-side)

**Anti-abuse**
- `honeypot` (hidden text input)
- `captchaToken` (optional, add later)

> Keep the form short at first. Non-required fields can be a secondary “Tell us more” section.

---

## 3) API Contracts (no code, just shape)

**Base URL:** `/api`

- `POST /preregistrations`
  - Accepts: required + any optional profile fields above
  - Returns: `{ id, email, username, createdAt }`
  - Behavior: 
    - Reject if email/username taken
    - Hash password (bcrypt)
    - Create pending user + send email verification

- `GET /availability?email=...&username=...`
  - Returns availability booleans to power inline checks

- `POST /verify-email`
  - Accepts: token from email link
  - Marks prereg as verified

- `POST /donations/checkout` *(later, when Stripe ready)*
  - Accepts: `{ amountCents, email }`
  - Returns: Checkout session URL (or payment link)

- `POST /webhooks/stripe` *(later)*
  - Handle `checkout.session.completed`

---

## 4) DB Outline (for Prisma)

*(Describe; you’ll implement the schema.)*

- `PreRegistrationUser`
  - `id`, `email (unique)`, `username (unique)`, `passwordHash`
  - `emailVerifiedAt`, `verificationToken`, `createdAt`
  - Profile fields: brand, brewingTypes[], roastingCompanies[], grindPreference, roastLevel, packageSizeInterest, subscriptionInterest, tasteNotesLiked[], caffeinePreference
  - Ops fields: country, stateOrRegion, referralSource, notes, deviceTimeZone
  - Anti-abuse: honeypotValue (store for audit), captchaScore
  - Consent: agreeToTermsAt, agreeToPrivacyAt, marketingOptInAt

- `DonationIntent` *(later)*
  - `id`, `preRegUserId?`, `email`, `amountCents`, `status` (INITIATED/PAID/FAILED), `stripeSessionId`, `createdAt`

- `AuditEvent` (optional)
  - `id`, `actor` (system/userId/null), `type`, `meta Json`, `createdAt`

---

## 5) Security & Privacy Requirements

- **Password**: store bcrypt hash only. Enforce min length (e.g., 8–12) and common-password denial.
- **Email verification**: required before marking prereg as “confirmed”.
- **Rate limiting**: IP-based throttling for prereg and availability endpoints.
- **Honeypot**: hidden field must be empty; if filled, drop request silently.
- **CAPTCHA**: optional; add if you see abuse.
- **PII**: never log raw passwords or tokens. Redact email in logs when possible.
- **Consent copy**: link Terms/Privacy; separate toggle for marketing.

---

## 6) Frontend — Step-by-Step (you design the UI)

1. **Route & Shell**
   - Create `/pre-register` route with a minimal layout.
   - Add global dark theme: **near-navy** background with coffee accents.

2. **Theme Tokens (pick colors)**
   - Base: near-navy (e.g., `#0A1B2A`)
   - Accents: caramel `#C6904B`, crema `#F5EFE6`, espresso `#4A2C2A`, leaf `#3DBE8B` (optional)
   - Ensure WCAG contrast on text/buttons.

3. **Background Motion (subtle)**
   - Animated galaxy / starfield with extremely low-motion parallax.
   - Respect `prefers-reduced-motion` (disable animation).
   - Keep it GPU-cheap (no heavy particles).

4. **Form Structure**
   - Section A: Account — email, username, password, confirm, consent toggles.
   - Section B (optional): Coffee profile chips/multiselects.
   - Section C: Location & referral (short).
   - Anti-abuse: a hidden honeypot input.

5. **UX Behaviors**
   - Inline availability checks on blur for email/username (`/availability`).
   - Password strength meter (client-side only; server re-validates).
   - Disable submit while loading; show spinner; surface precise field errors.
   - Success state: show “Check your email to verify” with resend link.

6. **Accessibility**
   - Proper `<label>` for inputs, helpful descriptions, visible focus rings.
   - Error summaries and per-field messages.
   - Keyboard-only flow works; tab order logical.

7. **Analytics (privacy-minded)**
   - Track anonymous “view prereg page”, “submit prereg”, “prereg success`.
   - Do **not** send PII in analytics payloads.

8. **Donation Page (later)**
   - Simple amount presets + custom amount.
   - On submit, call `/donations/checkout`; redirect to Stripe Checkout.
   - Add a short impact message and refund policy link.

---

## 7) Server — Step-by-Step

1. **Initialize Prisma**
   - `npx prisma init`
   - Design `PreRegistrationUser` and related models.
   - `npx prisma migrate dev --name init`
   - **Gotcha fix**: after `npm i`, run `npx prisma generate`.

2. **Validation**
   - Validate required fields; normalize casing (emails lowercased).
   - Reject duplicate email/username early with 409 + clear error key.

3. **Security**
   - Hash passwords (bcrypt).
   - Issue time-boxed email verification tokens (e.g., 24–48h).
   - IP rate-limit: `/preregistrations`, `/availability`, `/verify-email`.

4. **Email**
   - Compose verification email (short, branded later).
   - Link: `/verify?token=...` → calls `POST /verify-email`.

5. **Observability**
   - Minimal structured logs (request id, route, status).
   - Health check route: `/healthz`.

6. **Stripe (later)**
   - Create Product/Price or build dynamic amount flow.
   - Implement `/donations/checkout` and webhook handler.
   - Verify webhook signatures.

---

## 8) Migration Plan to Full App

- Create a one-time script to read `PreRegistrationUser` → create `User`, `UserPreference`, etc., in the production DB.
- Field mapping:
  - `email`, `username`, `passwordHash` → `User`
  - profile chips → `UserPreference` (arrays/enums)
  - location/referral → keep on `User` meta or `UserProfile`
- Keep `preRegId` on the final `User` for traceability.
- After migration, **do not** delete prereg data immediately—retain securely for audits for a defined period, then purge.

---

## 9) Content & Copy (placeholders you’ll write)

- **Headlines**: “Brew early. Taste better.” / “Reserve your mug.”
- **Value props**: early access perks, member discounts, first-batch drops.
- **Legal**: links to Terms & Privacy; short consent sentence.
- **Email verification**: clear subject + one click CTA.
- **Donation page**: “Fuel the roast”, transparent usage, optional tiers.

---

## 10) Local Dev Workflow

1. Create DB + set `DATABASE_URL`.
2. `/server`: install deps → `npx prisma generate` → `npx prisma migrate dev`.
3. Run API (e.g., `npm run dev` in server).
4. `/client`: install deps → set `VITE_API_URL` → run dev server.
5. Test flows: availability → prereg submit → email verify (simulate link locally) → (later) donation checkout.

---

## 11) Production Checklist (MVP)

**Client**
- [ ] SEO basics (title, description, social image)
- [ ] Canonical URL + robots (indexable or not, your choice)
- [ ] Cookie banner if using analytics beyond strictly necessary
- [ ] Accessibility pass (keyboard, contrast, labels)
- [ ] `prefers-reduced-motion` respected

**Server**
- [ ] Prisma migrations applied (`prisma migrate deploy`)
- [ ] `@prisma/client` generated on build
- [ ] Rate limiting enabled
- [ ] Email transport configured + tested
- [ ] HTTPS enforced (proxy/host)
- [ ] CORS: allow only client origin
- [ ] Logs with request ids
- [ ] Health check endpoint

**Data/Security**
- [ ] Passwords hashed (bcrypt)
- [ ] Email verification required
- [ ] Honeypot in place; captcha optional
- [ ] Backups enabled for DB
- [ ] Privacy policy & terms published

**Donations (when ready)**
- [ ] Stripe keys & webhook secret set
- [ ] Webhook handler deployed & verified
- [ ] Test payments succeed in Stripe test mode
- [ ] Thank-you screen + receipt email copy finalized

**Migration Readiness**
- [ ] Field mapping doc completed
- [ ] Dry-run export to staging DB
- [ ] Rollback plan defined

---

## 12) Issue Triage (common gotchas)

- **“@prisma/client did not initialize yet”**  
  Run `npm i` then `npx prisma generate` in `/server`. Ensure `DATABASE_URL` is valid.

- **Unique constraint conflicts**  
  Check `/availability` before submit; handle 409s gracefully client-side.

- **Email not arriving**  
  Verify SMTP credentials, check spam, and log the transport response. Provide resend link with cooldown.

---

## 13) Definition of Done (Pre-Reg MVP)

- Users can submit prereg, receive verification email, and confirm.
- Basic profile preferences captured (optional fields don’t block).
- Admin (you) can query prereg data in DB.
- Donation flow stubbed (or live if Stripe is ready).
- Migration plan documented.
