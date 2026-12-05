# Deploying a preview on Vercel

1. Sign in at https://vercel.com with GitHub and choose **Add New → Project → Import** `Seilsu-mx/Projects`. Framework is detected as Next.js; keep defaults.
2. Before the first deploy, add a Postgres database. On the import screen Vercel offers **Prisma Postgres** under *Optional Integrations*: click **Add** and connect it to the project (Neon from **Storage** works too). The integration adds the connection variables automatically; the app finds a direct `postgres://` URL in `DATABASE_URL`, `POSTGRES_URL`, or a prefixed variant such as `STORAGE_DATABASE_URL`. Accelerate URLs (`prisma+postgres://`, e.g. `PRISMA_DATABASE_URL`) are not used.
3. In **Settings → Environment Variables** add:
   - `AUTH_SECRET` — any long random string (`openssl rand -base64 32`).
   - `SHOW_DEV_EMAIL_LINKS=true` — preview only: emails are mocked, so confirmation/reset links are shown on screen.
   - `SUPER_ADMIN_EMAILS` — comma-separated emails that become Super admin when they sign in (creates the first staff account; the dev seed never runs in production). Sign up with that email, confirm it, sign in, and you land in `/mx/admin`.
   - `NEXT_PUBLIC_SITE_URL=https://landit.global` — once the domain is connected. Until then, links in emails use the Vercel production domain automatically.
4. Deploy. The build runs `prisma migrate deploy` automatically when a database URL is found. If you added `AUTH_SECRET` after the first deploy, use **Deployments → ⋯ → Redeploy** so it takes effect.

Notes
- Mock document storage writes to the local filesystem, which is not persistent on Vercel. Uploaded files in a preview can disappear; the S3 adapter fixes this (Phase 2/4).
- Remove `SHOW_DEV_EMAIL_LINKS` before real customers use the site, and configure a real email provider.
- Contact email is connected last (see ROADMAP).

## Connecting landit.global
1. Vercel → project **projects** → **Settings → Domains** → add `landit.global` and `www.landit.global`. Choose to redirect `www` to the apex.
2. Vercel shows the DNS records to create. At your registrar, either point the nameservers to Vercel, or add an `A` record for `@` with the value Vercel shows (typically `76.76.21.21`) and a `CNAME` for `www` → `cname.vercel-dns.com`. Use exactly what the Domains screen lists.
3. Wait until Vercel shows **Valid Configuration** (HTTPS is issued automatically).
4. Add `NEXT_PUBLIC_SITE_URL=https://landit.global` (Production) and redeploy.
5. Check: `https://landit.global` redirects to `/mx`; `https://landit.global/pricing` redirects to `/mx/pricing`.
