# Deploying a preview on Vercel

1. Sign in at https://vercel.com with GitHub and choose **Add New → Project → Import** `Seilsu-mx/Projects`. Framework is detected as Next.js; keep defaults.
2. Before the first deploy, add a Postgres database. On the import screen Vercel offers **Prisma Postgres** under *Optional Integrations*: click **Add** and connect it to the project (Neon from **Storage** works too). The integration adds the connection variables automatically; the app finds a direct `postgres://` URL in `DATABASE_URL`, `POSTGRES_URL`, or a prefixed variant such as `STORAGE_DATABASE_URL`. Accelerate URLs (`prisma+postgres://`, e.g. `PRISMA_DATABASE_URL`) are not used.
3. In **Settings → Environment Variables** add:
   - `AUTH_SECRET` — any long random string (`openssl rand -base64 32`).
   - `SHOW_DEV_EMAIL_LINKS=true` — preview only: emails are mocked, so confirmation/reset links are shown on screen.
   - Optionally `NEXT_PUBLIC_SITE_URL` — only needed once a custom domain is connected. Until then, links in emails use the Vercel production domain automatically.
4. Deploy. The build runs `prisma migrate deploy` automatically when a database URL is found. If you added `AUTH_SECRET` after the first deploy, use **Deployments → ⋯ → Redeploy** so it takes effect.

Notes
- Mock document storage writes to the local filesystem, which is not persistent on Vercel. Uploaded files in a preview can disappear; the S3 adapter fixes this (Phase 2/4).
- Remove `SHOW_DEV_EMAIL_LINKS` before real customers use the site, and configure a real email provider.
- Custom domain and email are connected last (see ROADMAP).
