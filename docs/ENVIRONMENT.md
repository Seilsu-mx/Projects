# Environment variables

See `.env.example`. Never commit `.env`.

| Variable | Required | Notes |
| --- | --- | --- |
| `DATABASE_URL` | Yes | PostgreSQL 14+. Use a pooled URL on Vercel. |
| `AUTH_SECRET` | Yes | `openssl rand -base64 32`. Rotating it signs everyone out. |
| `AUTH_TRUST_HOST` | Dev/self-host | `true` behind proxies; Vercel sets this automatically. |
| `NEXT_PUBLIC_SITE_URL` | Yes | Absolute origin used in email links and metadata. |
| `SUPER_ADMIN_EMAILS` | Production, first time | Comma-separated emails promoted to Super admin on sign-in (ADR-015). Remove once staff roles are set. |
| `EMAIL_PROVIDER` | No | `console` (mock, default). `resend` in Phase 4. |
| `STORAGE_PROVIDER` | No | `mock` (default). `s3` in Phase 2. |
| `PAYMENTS_PROVIDER` | No | `mock` (default). `stripe` in Phase 4. |
| `KYC_PROVIDER` / `ESIGN_PROVIDER` | No | `mock` until a vendor is selected (Phase 5). |
| `SEED_PASSWORD` | No | Password for dev seed accounts. |

Future keys (Resend, S3, Stripe, Google/Apple OAuth, Sentry, Upstash) are listed, commented, in `.env.example`.
