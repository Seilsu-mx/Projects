# Deploying a preview on Vercel

1. Sign in at https://vercel.com with GitHub and choose **Add New → Project → Import** `Seilsu-mx/Projects`. Framework is detected as Next.js; keep defaults.
2. Before the first deploy, open **Storage → Create Database → Neon (Postgres)** and connect it to the project. Vercel adds `DATABASE_URL` automatically.
3. In **Settings → Environment Variables** add:
   - `AUTH_SECRET` — any long random string (`openssl rand -base64 32`).
   - `SHOW_DEV_EMAIL_LINKS=true` — preview only: emails are mocked, so confirmation/reset links are shown on screen.
   - Optionally `NEXT_PUBLIC_SITE_URL` — the deployment URL.
4. Deploy. The build runs `prisma migrate deploy` automatically when `DATABASE_URL` is set.

Notes
- Mock document storage writes to the local filesystem, which is not persistent on Vercel. Uploaded files in a preview can disappear; the S3 adapter fixes this (Phase 2/4).
- Remove `SHOW_DEV_EMAIL_LINKS` before real customers use the site, and configure a real email provider.
- Custom domain and email are connected last (see ROADMAP).
