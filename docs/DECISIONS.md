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
Seven roles from the brief map to explicit permissions in `src/lib/auth/rbac.ts` (pure, edge-safe, unit-testable). Server-side guards are authoritative; UI hiding is cosmetic. `/admin/team` renders the live matrix.

### ADR-007 — Ports & mock adapters for every integration
Email, storage, payments, KYC, e-signature sit behind interfaces with `mode: "mock" | "live"`. Mocks log to the console and return `mock_`-prefixed references. Government procedures get **no** simulated integration; operations update them manually with documentary evidence. Swapping to Resend/S3/Stripe is an adapter + env change.

### ADR-008 — Pricing is a catalog, never hardcoded in UI
Pages read `getPricingCatalog(market)`. Today it returns a **sample** catalog (`isSample: true` → UI notice). Phase 3 reads `PricingPackage`/`PriceComponent` edited from `/admin/pricing`. LAND IT. fees and pass-through fees (notarial, government, translation, apostille, third-party professional) are separate `FeeKind`s end-to-end, and the full estimate is shown before checkout.

### ADR-009 — Money as integer minor units
All amounts are integers in minor units with an ISO currency code (MXN, USD; extensible). No floats in money paths.

### ADR-010 — Sample data is isolated and labeled
App/admin screens render from `src/lib/sample-data` until Phase 2/3 loaders land. Every such screen shows a “Development preview / sample data” banner; sample names include “Sample”. No fabricated customers, partners, metrics or credentials appear on the marketing site.

### ADR-011 — Rate limiting: in-memory now, shared store before scale
Fixed-window limiter keyed by hashed IP per action (sign-in, sign-up, reset, contact). Must move to Redis/Upstash before running multiple instances.

### ADR-012 — Prisma 6 (not 7)
Prisma 7 changes configuration and requires driver adapters; Prisma 6 is stable and fully supported by `@auth/prisma-adapter`. Revisit when upgrading.

### ADR-013 — Motion system without an animation library
Load, scroll and interaction animations use CSS (keyframes, transitions, scroll-driven `animation-timeline`) plus one ~2 KB client island (`MotionRuntime`, an IntersectionObserver + delegated pointer listener). No Framer Motion/GSAP: zero new dependencies, pages stay server components, and everything animates only `transform`/`opacity`/`filter`. Load animations are CSS-only so they never wait for hydration (LCP). Scroll reveals pre-hide content only when an inline boot script confirms motion is allowed, with a 3 s failsafe, so reduced-motion and no-JS visitors always see everything. Details in `docs/MOTION.md`.
