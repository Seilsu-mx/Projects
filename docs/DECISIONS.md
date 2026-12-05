# Architecture Decision Records

Short records of significant decisions. Status: **Accepted** unless noted.

### ADR-001 — Next.js App Router + TypeScript + Tailwind v4 + shadcn/ui conventions
Workspace was empty, so we initialized with the brief’s preferred stack. App Router gives static marketing pages and dynamic authenticated surfaces in one framework. shadcn/ui is used as a *pattern* (components owned in `src/components/ui`, built on Radix) rather than a dependency, so the visual language stays custom and not template-like.

### ADR-002 — One deployable, three surfaces
Marketing, customer app and admin live in one Next.js app, separated by route groups, layouts and guards. Faster iteration for Phases 1–3; shared design system and domain code. Admin can be split to its own subdomain/deployment later if security posture requires it.

### ADR-003 — Design system: tokens in CSS `@theme`, Geist type
Tokens (ink/paper/mist/slate/line/accent, radii, shadows, fluid type scale) live in `globals.css` via Tailwind v4 `@theme`. Geist is self-hosted through the `geist` package (no runtime Google Fonts dependency). Accent green is restricted to the brand period, primary CTAs on dark surfaces and “active” signals.

### ADR-004 — Markets are data, not code
All country-specific values (entity types, workflow stages, document categories, review triggers, currencies, pricing) live in `MarketDefinition` config and matching DB tables keyed by `marketCode`. Core components consume the type, never “Mexico”. New markets = new config + rows.

### ADR-005 — Auth.js v5, credentials first, JWT sessions
- Credentials provider with bcrypt (cost 12). Email must be verified before sign-in.
- JWT sessions (8h max age, rolling 30 min) carry `id` and `role`; required for credentials in Auth.js and edge-compatible for middleware.
- `Account`/`Session` models are already present so Google and Apple can be added with the Prisma adapter without migration churn.
- Verification and reset tokens are random 256-bit values; only SHA-256 hashes are stored; reset tokens are single-use, 1h TTL.
- Sign-up and reset requests return identical responses whether or not the account exists (no enumeration).
- Trade-off: JWT sessions can’t be revoked server-side instantly. Mitigation planned in Phase 2: a `sessionVersion` on `User` checked in the `jwt` callback, bumped on password change / role change / disable.

### ADR-006 — RBAC as a pure permission matrix
Seven roles from the brief map to explicit permissions in `src/lib/auth/rbac.ts` (pure, edge-safe, unit-testable). Server-side guards are authoritative; UI hiding is cosmetic. `/mx/admin/team` renders the live matrix.

### ADR-007 — Ports & mock adapters for every integration
Email, storage, payments, KYC, e-signature sit behind interfaces with `mode: "mock" | "live"`. Mocks log to the console and return `mock_`-prefixed references. Government procedures get **no** simulated integration; operations update them manually with documentary evidence. Swapping to Resend/S3/Stripe is an adapter + env change.

### ADR-008 — Pricing is a catalog, never hardcoded in UI
Pages read `getPricingCatalog(market)`, which reads `PricingPackage`/`PriceComponent` rows edited by Finance in `/mx/admin/pricing` (Phase 3). `src/config/pricing.ts` seeds those rows on deploy and is the fallback when no database is reachable (e.g. a local static build). Saving in the admin revalidates `/mx/pricing` immediately and records before/after amounts in the audit log. LAND IT. fees and pass-through fees (notarial, government, translation, apostille, third-party professional) are separate `FeeKind`s end-to-end, and the full estimate is shown before checkout.

### ADR-009 — Money as integer minor units
All amounts are integers in minor units with an ISO currency code (MXN, USD; extensible). No floats in money paths.

### ADR-010 — Sample data is isolated and labeled
*Superseded in Phase 3:* the customer app and admin now read real data; `src/lib/sample-data` was removed. Mocked integrations (email, payments, KYC) are still labeled as such in the admin banner. No fabricated customers, partners, metrics or credentials appear on the marketing site.

### ADR-011 — Rate limiting: in-memory now, shared store before scale
Fixed-window limiter keyed by hashed IP per action (sign-in, sign-up, reset, contact). Must move to Redis/Upstash before running multiple instances.

### ADR-012 — Prisma 6 (not 7)
Prisma 7 changes configuration and requires driver adapters; Prisma 6 is stable and fully supported by `@auth/prisma-adapter`. Revisit when upgrading.

### ADR-013 — Motion system without an animation library
Load, scroll and interaction animations use CSS (keyframes, transitions, scroll-driven `animation-timeline`) plus one ~2 KB client island (`MotionRuntime`, an IntersectionObserver + delegated pointer listener). No Framer Motion/GSAP: zero new dependencies, pages stay server components, and everything animates only `transform`/`opacity`/`filter`. Load animations are CSS-only so they never wait for hydration (LCP). Scroll reveals pre-hide content only when an inline boot script confirms motion is allowed, with a 3 s failsafe, so reduced-motion and no-JS visitors always see everything. Details in `docs/MOTION.md`.

### ADR-014 — Market-prefixed URLs on landit.global (`/mx`)
**Decision.** The production domain is `landit.global`. Every surface of a market lives under its prefix: marketing `landit.global/mx`, customer app `/mx/app`, admin `/mx/admin`, auth `/mx/sign-in`. Implemented as one dynamic segment, `src/app/[market]/`, with `generateStaticParams` from the market config, so marketing pages stay static per market; the layout calls `notFound()` for any slug that isn’t a configured market (not `dynamicParams = false`, which breaks `revalidatePath` on Next 15).
**Root.** `landit.global/` answers with a *temporary* (307) redirect to `/mx` while Mexico is the only live market. When a second market launches, `/` becomes a market chooser (or geo-suggested redirect) without breaking any URL. Unprefixed paths (`/pricing`, `/app`, links shared before this change) get a *permanent* (308) redirect to `/mx/…`.
**How code stays market-agnostic.** Market slugs are config (`MarketDefinition.slug`, mirrored in `MARKET_SLUGS` in `src/lib/routes.ts` so the edge middleware doesn’t bundle market content; a build-time check fails if they drift). Middleware sets an `x-landit-market` header; server code builds URLs with `mpath()` and reads the market with `requestMarket()`. Client and server components link with `@/components/routing/link`, a drop-in for `next/link` that adds the active prefix. Admin queries filter by the market in the URL, so `/co/admin` will only ever show Colombian cases.
**Alternatives rejected.** Next.js `basePath: "/mx"` (one global prefix, can’t host a second market in the same deployment); subdomains (`mx.landit.global`: extra DNS/cookie scope work and splits SEO authority); query/cookie-based market (not shareable, not crawlable).
**Adding a market.** Add its `MarketDefinition` (with `slug`), add the slug to `MARKET_SLUGS`, seed its reference data and pricing. Auth.js error pages point to the default market’s sign-in.

### ADR-015 — Evidence-gated stages and the Phase 3 admin
**Decision.** A workflow stage flagged `requiresEvidence` (name authorization, power of attorney, notarial incorporation, commercial registry, tax registration, e.firma, banking) can only move to `COMPLETED` when an **approved** document from the same company is linked as `evidenceDocumentId`. Enforced in the server action, not the UI. Staff can upload evidence directly from the case (stored privately, category `evidence`, auto-approved with a `DocumentReview` by the uploader). We never mark a government step complete without proof.
**Other rules enforced server-side.** Rejecting a document requires a reason, which the customer sees and which triggers a (mock) email asking for a replacement. A case can only be completed when every stage is completed; it then marks the company `INCORPORATED`. Putting a case on hold or cancelling needs a reason. KYC can be set to verified only when every identity and proof-of-address document is approved. Providers start inactive; activation requires credentials verified by Legal (`providers:verify`), and editing credentials voids the verification. Only active, verified providers can be assigned to cases. Changing a user’s role bumps `sessionVersion`, signing them out everywhere.
**Traceability.** Every admin mutation writes `AuditLog`; case-level changes also write `CaseEvent`, rendered as the case activity feed. Opening a case or the customer list logs a PII-access audit entry. Notes are internal by default; “share with customer” notes appear on the customer’s Progress page.
**First admin in production.** The dev seed refuses to run in production, so `SUPER_ADMIN_EMAILS` (comma-separated) promotes those verified accounts to Super admin on sign-in (audited as `user.role.bootstrap`). After that, roles are managed in Team & roles.

