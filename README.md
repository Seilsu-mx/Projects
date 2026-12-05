# LAND IT.

> Don’t just enter a market. Land your business.

Global business landing platform. First market: **Mexico**.
This repository contains Phase 1 (brand + marketing site) and the foundation for Phase 2 (customer web app) and Phase 3 (admin dashboard).

![Brand sheet](docs/images/brand-sheet.png)

## Quick start

```bash
cp .env.example .env            # then set AUTH_SECRET (openssl rand -base64 32)
docker compose up -d db         # or point DATABASE_URL at any PostgreSQL 14+
npm install                     # runs prisma generate
npm run db:migrate              # applies prisma/migrations
npm run db:seed                 # market config + dev accounts
npm run dev                     # http://localhost:3000 → redirects to /mx
```

Dev accounts (created by the seed, development only — password is `SEED_PASSWORD`, default `landit-dev-2026`):

| Email | Role | Lands on |
| --- | --- | --- |
| `customer@example.com` | CUSTOMER | `/mx/app` |
| `admin@example.com` | SUPER_ADMIN | `/mx/admin` |
| `support@example.com` | SUPPORT | `/mx/admin` (restricted) |

Emails are **mocked**: verification and reset links are printed to the server console. In `next dev`, they’re also shown on screen.

## Scripts

| Script | Purpose |
| --- | --- |
| `npm run dev` / `build` / `start` | Next.js |
| `npm run lint` / `typecheck` | Quality gates |
| `npm run db:migrate` / `db:deploy` | Prisma migrations (dev / prod) |
| `npm run db:seed` / `db:studio` | Seed & inspect data |

## Documentation

- [Architecture](docs/ARCHITECTURE.md) — stack, folders, data model, request flow
- [Decisions](docs/DECISIONS.md) — ADRs for every significant choice
- [Brand & design system](docs/BRAND.md)
- [Security](docs/SECURITY.md)
- [Environment](docs/ENVIRONMENT.md)
- [Roadmap](docs/ROADMAP.md) — phases and what’s next

## What’s real vs. sample

| Area | Status |
| --- | --- |
| Marketing site, all routes | ✅ Real |
| Auth: sign-up, email verification, sign-in, reset, sessions, RBAC route guards | ✅ Real (Postgres + Auth.js) |
| Contact form | ✅ Real (stored in `ContactSubmission`; email mocked) |
| Pricing values | ✅ Approved by the LAND IT. team (`src/config/pricing.ts`); admin editing in Phase 3 |
| Customer app & admin screens | ⚠️ UI foundation rendering **sample data** (`src/lib/sample-data`), labeled on every screen |
| Email, storage, payments, KYC, e-signature | 🧪 Mocked adapters (`src/lib/integrations`) |
| Government procedures | ❌ No integration — tracked manually with documentary evidence (by design) |
| Legal pages | ⚠️ Drafts, must be reviewed by counsel |
