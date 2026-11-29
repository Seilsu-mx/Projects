// Applies pending migrations during deployment builds when a database is configured.
// Skipped locally (no DATABASE_URL) so `npm run build` still works for the static site.
import { execSync } from "node:child_process";

if (!process.env.DATABASE_URL) {
  console.log("[migrate] DATABASE_URL not set — skipping migrations.");
} else if (process.env.VERCEL || process.env.MIGRATE_ON_BUILD === "true") {
  execSync("npx prisma migrate deploy", { stdio: "inherit" });
} else {
  console.log("[migrate] Not a deployment build — run `npm run db:migrate` locally.");
}
