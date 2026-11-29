/**
 * Development seed. Syncs market reference data (see reference-data.ts) and
 * creates DEVELOPMENT-ONLY accounts. Refuses to run in production.
 */
import { PrismaClient } from "@prisma/client";
import bcrypt from "bcryptjs";
import { syncReferenceData } from "./reference-data";

const db = new PrismaClient();

async function main() {
  if (process.env.NODE_ENV === "production") throw new Error("Refusing to seed in production.");
  const password = process.env.SEED_PASSWORD ?? "landit-dev-2026";

  await syncReferenceData(db);

  const hash = await bcrypt.hash(password, 12);
  const users = [
    { email: "customer@example.com", name: "Dev Customer", role: "CUSTOMER" as const },
    { email: "admin@example.com", name: "Dev Admin", role: "SUPER_ADMIN" as const },
    { email: "support@example.com", name: "Dev Support", role: "SUPPORT" as const },
  ];
  for (const u of users) {
    await db.user.upsert({
      where: { email: u.email },
      update: {},
      create: { ...u, passwordHash: hash, emailVerified: new Date(), ...(u.role === "CUSTOMER" ? { customer: { create: {} } } : {}) },
    });
  }
  console.log(`Seeded market MX and dev users (${users.map((u) => u.email).join(", ")}) with SEED_PASSWORD.`);
}

main().finally(() => db.$disconnect());
