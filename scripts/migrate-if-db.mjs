// Applies pending migrations and syncs reference data during deployment builds when a database is configured.
// Skipped locally (no database URL) so `npm run build` still works for the static site.
import { execSync } from "node:child_process";
import { resolveDatabaseUrl } from "./database-url.mjs";

const url = resolveDatabaseUrl();
if (!url) {
  console.log("[migrate] No PostgreSQL URL found — skipping migrations.");
} else if (process.env.VERCEL || process.env.MIGRATE_ON_BUILD === "true") {
  const env = { ...process.env, DATABASE_URL: url };
  execSync("npx prisma migrate deploy", { stdio: "inherit", env });
  // Market configuration (entity types, workflow stages, packages) that the app depends on.
  execSync("npx tsx prisma/reference-data.ts", { stdio: "inherit", env });
} else {
  console.log("[migrate] Not a deployment build — run `npm run db:migrate` locally.");
}
