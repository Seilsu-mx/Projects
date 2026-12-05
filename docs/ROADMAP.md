# Roadmap

## Phase 1 — Brand & marketing website ✅
Brand identity, design system, homepage, product pages (Business, Banking, Compliance, Mexico), pricing with full cost estimator, How It Works (12 stages with actor/attendance labels), FAQ, About, Contact (persisted), legal page drafts, responsive navigation, auth entry points.

**Foundations laid for Phase 2/3:** Prisma schema + initial migration, Auth.js (sign-up, verification, sign-in, reset, sign-out), RBAC matrix and guards, audit log, mocked integration ports, customer app shell (dashboard, tracker, company builder, onboarding, documents) and admin shell (overview, cases, customers, document review, providers, pricing, roles) on sample data.

**Open items needing the LAND IT. team:** contact email (domain is landit.global), social profiles, real pricing, legal entity details for Terms/Privacy, counsel review of legal pages and Mexico content.

## Phase 2 — Customer web app
- Replace sample data with Prisma-backed services in `src/server/<domain>` scoped to the session user.
- Persist onboarding drafts (`OnboardingDraft`) and company builder → `Company`/`Shareholder`, submit for Legal review.
- S3 storage adapter: signed upload/download, scanning, previews (PDF/image), replacement flow.
- Settings: profile, password change, session revocation (`sessionVersion`).
- Case creation on checkout (mock payment until Phase 4).

## Phase 3 — Admin platform ✅ (2026-12)
- All routes moved under the market prefix: `landit.global/mx` (ADR-014).
- Real overview KPIs and “needs attention” list; case list with search and status filters.
- Case detail: evidence-gated stage updates, staff evidence upload, internal / customer-visible notes, activity feed, case manager, case status, review flags, KYC status, provider assignment (ADR-015).
- Document review queue: open file, approve, reject with reason (customer sees it; mock email).
- Providers: create/edit, Legal verification, activation, assignment.
- Pricing editor backed by `PricingPackage` / `PriceComponent`; the public pricing page reads it.
- Team & roles: staff list, set role by email, `SUPER_ADMIN_EMAILS` bootstrap.
- **Still open:** staff 2FA, customer detail page with field-level PII reveal, provider portal (`cases:read_assigned`).

## Phase 4 — Business operations
Stripe (checkout, invoices, refunds, webhooks), Resend email templates, notifications, document templates (always marked draft until professionally validated), reporting, compliance calendars.

## Phase 5 — Integrations
KYC vendor, e-signature vendor, accounting systems. Government procedures only where technically and legally available — never simulated.

## Phase 6 — Mobile
Expose services as `/api/v1/*` with bearer auth; React Native + Expo app sharing Zod schemas and market config.
