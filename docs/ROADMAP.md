# Roadmap

## Phase 1 — Brand & marketing website ✅
Brand identity, design system, homepage, product pages (Business, Banking, Compliance, Mexico), pricing with full cost estimator, How It Works (12 stages with actor/attendance labels), FAQ, About, Contact (persisted), legal page drafts, responsive navigation, auth entry points.

**Foundations laid for Phase 2/3:** Prisma schema + initial migration, Auth.js (sign-up, verification, sign-in, reset, sign-out), RBAC matrix and guards, audit log, mocked integration ports, customer app shell (dashboard, tracker, company builder, onboarding, documents) and admin shell (overview, cases, customers, document review, providers, pricing, roles) on sample data.

**Open items needing the LAND IT. team:** official domain & contact email, social profiles, real pricing, legal entity details for Terms/Privacy, counsel review of legal pages and Mexico content.

## Phase 2 — Customer web app
- Replace sample data with Prisma-backed services in `src/server/<domain>` scoped to the session user.
- Persist onboarding drafts (`OnboardingDraft`) and company builder → `Company`/`Shareholder`, submit for Legal review.
- S3 storage adapter: signed upload/download, scanning, previews (PDF/image), replacement flow.
- Settings: profile, password change, session revocation (`sessionVersion`).
- Case creation on checkout (mock payment until Phase 4).

## Phase 3 — Admin platform
Case detail (stages, evidence-gated completion, notes, activity), document review actions with reasons, customer profiles with audited PII access, provider CRUD + assignment, pricing editor, staff management with 2FA.

## Phase 4 — Business operations
Stripe (checkout, invoices, refunds, webhooks), Resend email templates, notifications, document templates (always marked draft until professionally validated), reporting, compliance calendars.

## Phase 5 — Integrations
KYC vendor, e-signature vendor, accounting systems. Government procedures only where technically and legally available — never simulated.

## Phase 6 — Mobile
Expose services as `/api/v1/*` with bearer auth; React Native + Expo app sharing Zod schemas and market config.
