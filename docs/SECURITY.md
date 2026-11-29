# Security & privacy

## Implemented (Phase 1)
- **Passwords:** bcrypt cost 12; min 10 chars with letters and numbers; constant-time-ish path for unknown users.
- **Email verification** required before sign-in.
- **Tokens:** 256-bit random, only SHA-256 hashes persisted; reset tokens single-use, 1h TTL; all outstanding reset tokens invalidated on use.
- **No account enumeration** on sign-up or reset.
- **Sessions:** Auth.js JWT, HttpOnly secure cookies, 8h max age, rolling refresh.
- **Authorization:** middleware + server-side guards (`requireUser`, `requireStaff`, `requirePermission`) on every protected layout/page.
- **Input validation:** Zod on every server action; honeypot on contact form.
- **Rate limiting:** per-action, per hashed IP (in-memory — see ADR-011).
- **Audit log:** sign-in, sign-up, email verification, reset request/complete. Append-only `AuditLog` model with indexes.
- **Open-redirect protection** on `callbackUrl`.
- **Sensitive documents:** storage port only exposes short-lived signed URLs; no public URLs anywhere in the model.
- **Never stored:** e.firma private keys/passwords, government portal credentials.

## Required before production
- [ ] Security headers (CSP, HSTS, frame-ancestors, referrer-policy) in `next.config.ts`.
- [ ] Shared rate-limit store (Upstash Redis).
- [ ] `sessionVersion` revocation (ADR-005).
- [ ] Field-level encryption for `Customer.taxId`, DOB and address (KMS-managed key).
- [ ] S3 bucket: block public access, SSE-KMS, signed URLs ≤ 5 min, malware scanning on upload, MIME/size validation.
- [ ] Audit every sensitive read (`document.view`, `customer.view_pii`).
- [ ] Error tracking (Sentry) with PII scrubbing; structured logs.
- [ ] Automated DB backups + restore drill; data-retention schedule.
- [ ] Privacy notice finalized by counsel (LFPDPPP), ARCO request workflow, consent records.
- [ ] Dependency scanning and secret scanning in CI.
- [ ] 2FA for all staff roles.
