# Architecture

## Overview

LAND IT. is one Next.js application containing three surfaces that share a design system, domain configuration and server layer:

| Surface | Routes | Audience | Rendering |
| --- | --- | --- | --- |
| Marketing site | `/mx`, `/mx/mexico`, `/mx/business`, `/mx/banking`, `/mx/compliance`, `/mx/pricing`, `/mx/how-it-works`, `/mx/about`, `/mx/contact`, `/mx/faq`, `/mx/legal/*` | Public | Static (SSG per market) |
| Auth | `/mx/sign-in`, `/mx/sign-up`, `/mx/forgot-password`, `/mx/reset-password`, `/mx/verify-email` | Public | Dynamic |
| Customer app | `/mx/app/**` | `CUSTOMER` | Dynamic, auth-guarded |
| Admin | `/mx/admin/**` | Staff roles | Dynamic, auth + permission-guarded, data scoped to the market |

Every user-facing route lives under a **market prefix** (`landit.global/mx/…`), implemented as the `src/app/[market]/` segment. `/` redirects to `/mx`; unprefixed legacy paths (`/pricing`, `/app`) redirect permanently to `/mx/…`. Internal links use `@/components/routing/link` (prefixes automatically) and server code uses `mpath()` from `src/server/market.ts`. See ADR-014.

A single deployable keeps Phase 1–3 velocity high. The boundary is enforced by route groups, layouts and guards — not by separate repos — so the admin can later be split out (e.g. `admin.landit…`) without rewriting (ADR-002).

## Stack

Next.js 15 (App Router, React 19, TypeScript strict) · Tailwind CSS v4 · shadcn/ui conventions on Radix primitives · Lucide icons · Geist Sans/Mono · Prisma 6 + PostgreSQL · Auth.js v5 (credentials, JWT sessions) · Zod v4 · bcryptjs.

## Folder structure

```
prisma/
  schema.prisma            # full domain model (see below)
  migrations/              # SQL migrations (committed)
  seed.ts                  # market config + dev accounts (refuses in production)
public/brand/              # logo SVGs (wordmark variants, mark)
src/
  app/
    (marketing)/           # public site, shared header/footer layout
    (auth)/                # split-screen auth layout
    app/                   # customer web app (guarded layout)
    admin/                 # admin dashboard (staff-guarded layout)
    api/auth/[...nextauth] # Auth.js handlers
    icon.svg               # favicon
  auth.config.ts           # edge-safe Auth.js config (middleware)
  auth.ts                  # full Auth.js config (Node, Prisma)
  middleware.ts            # coarse route protection
  components/
    ui/                    # design-system primitives (button, input, badge, card, accordion…)
    brand/                 # Wordmark, LogoMark, social icons
    marketing/             # header, footer, sections, hero dashboard, pricing estimator…
    workflow/              # actor/mode labels, status badges, incorporation tracker
    app/ admin/ auth/      # surface-specific components
  config/
    site.ts                # nav, contact, disclaimer (placeholders marked TODO)
    markets/               # MarketDefinition type + mexico.ts + registry
    pricing.ts             # SAMPLE pricing catalog
    faq.ts
  lib/
    auth/                  # rbac.ts (pure), password.ts, tokens.ts
    integrations/          # ports (types.ts) + MOCK adapters (index.ts)
    validation/            # zod schemas shared by client & server
    domain/                # pure business rules (company rules, provider kinds, statuses)
    db.ts rate-limit.ts utils.ts
  server/
    actions/               # server actions (auth, contact)
    guards.ts              # requireUser / requireStaff / requirePermission
    audit.ts pricing.ts verify-email.ts
docs/
```

## Market abstraction

Nothing in core code knows about Mexico. `src/config/markets/types.ts` defines a `MarketDefinition` (entity types, 12-stage workflow, document categories, review triggers, currencies). `mexico.ts` implements it. The database mirrors this as data (`Market`, `LegalEntityType`, `WorkflowStage`), keyed by `marketCode`, so LAND IT USA / Colombia / Spain / Brazil are new rows + a config file, not code changes (ADR-004).

Each workflow stage carries:
- `actor` — `customer | platform | professional | authority`, rendered as transparency labels everywhere;
- `mode` — `automated | remote | in_person_possible | in_person_required`, so physical attendance is never hidden;
- `requiresEvidence` — government/notarial stages cannot be marked `COMPLETED` without an evidence document (`CaseStage.evidenceDocumentId`, enforced in the Phase 3 service layer).

## Data model (prisma/schema.prisma)

- **Identity:** `User` (role enum), `Account`/`Session`/`VerificationToken` (Auth.js-compatible), `PasswordResetToken`. Tokens are stored as SHA-256 hashes only.
- **Configuration:** `Market`, `LegalEntityType`, `WorkflowStage`, `PricingPackage`, `PriceComponent` (with `FeeKind`: service, notarial, government, translation, apostille, third-party professional, additional).
- **Customers:** `Customer` (KYC profile), `OnboardingDraft` (save & continue), `Company`, `Shareholder` (individual/corporate, ownership in basis points, legal rep, beneficial owner).
- **Cases:** `IncorporationCase` (unique human reference, case manager), `CaseStage` (9 statuses from the brief), `CaseReviewFlag`, `CaseNote` (internal/external), `CaseEvent` (activity history).
- **Documents:** `Document` (category, 6 statuses, private `storageKey`, expiry, rejection reason, replacement request), `DocumentReview`.
- **Providers:** `Provider` (kind, credentials, coverage, contracted pricing, availability), `ProviderMember` (PROVIDER-role users), `ProviderAssignment` (with performance rating).
- **Commerce:** `Order`, `OrderLine` (fee kind per line), `Invoice`, `Payment`, `Refund`. Money is integer minor units + ISO currency.
- **Ops:** `SupportTicket`, `ContactSubmission`, `AuditLog` (append-only, indexed by entity and actor).

## Request flow & authorization

1. `middleware.ts` (edge) resolves the market prefix (redirecting `/` and unprefixed paths), sets the `x-landit-market` request header, blocks unauthenticated access to `/{market}/app` and `/{market}/admin`, and bounces non-staff away from admin.
2. Layouts call `requireUser()` / `requireStaff()` (Node) — middleware is never the only check.
3. Pages and server actions call `requirePermission("…")` against the RBAC matrix in `src/lib/auth/rbac.ts`.
4. Data access lives in `src/server/customer/*` (scoped to the session user) and `src/server/admin/*` (scoped to the market in the URL). Admin mutations are in `src/server/actions/admin.ts`: each re-checks its permission, writes an `AuditLog` row and, when a case is touched, a `CaseEvent` (the case activity feed).

## API-first for mobile (Phase 6)

Business logic lives in `src/server` and `src/config`, not in components. When the React Native/Expo app starts, the same services are exposed through versioned route handlers (`/api/v1/*`) with bearer-token auth; server actions remain the web’s thin adapter. Zod schemas in `src/lib/validation` are shared.

## Integrations

Each external service has a port in `src/lib/integrations/types.ts` and a clearly labeled mock. Mocks never pretend to reach real providers. Government procedures intentionally have no integration (ADR-007).
