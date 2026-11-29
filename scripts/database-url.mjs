// Resolves a direct PostgreSQL connection string from the environment.
// Vercel's storage integrations name variables differently (Prisma Postgres sets
// DATABASE_URL + PRISMA_DATABASE_URL, Neon sets DATABASE_URL + POSTGRES_URL, and a
// custom prefix turns these into e.g. STORAGE_DATABASE_URL). Accelerate URLs
// (prisma+postgres://) are skipped: the plain Prisma client needs a direct URL.
const PREFERRED = ["DATABASE_URL", "POSTGRES_PRISMA_URL", "POSTGRES_URL", "DATABASE_URL_UNPOOLED", "POSTGRES_URL_NON_POOLING"];
const isDirect = (v) => typeof v === "string" && /^postgres(ql)?:\/\//.test(v);

export function resolveDatabaseUrl(env = process.env) {
  for (const k of PREFERRED) if (isDirect(env[k])) return env[k];
  for (const [k, v] of Object.entries(env)) if (/_(DATABASE_URL|POSTGRES_URL)$/.test(k) && isDirect(v)) return v;
  return undefined;
}
