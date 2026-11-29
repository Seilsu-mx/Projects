/**
 * Development seed. Creates market configuration from src/config and two
 * DEVELOPMENT-ONLY accounts. Refuses to run in production.
 */
import { PrismaClient } from "@prisma/client";
import bcrypt from "bcryptjs";
import { mexico } from "../src/config/markets/mexico";
import { pricingCatalog } from "../src/config/pricing";

const db = new PrismaClient();

async function main() {
  if (process.env.NODE_ENV === "production") throw new Error("Refusing to seed in production.");
  const password = process.env.SEED_PASSWORD ?? "landit-dev-2026";

  await db.market.upsert({
    where: { code: mexico.code },
    update: {},
    create: { code: mexico.code, name: mexico.name, brand: mexico.brand, status: mexico.status, defaultCurrency: mexico.defaultCurrency, supportedCurrencies: mexico.supportedCurrencies },
  });
  for (const e of mexico.entityTypes) {
    await db.legalEntityType.upsert({
      where: { marketCode_code: { marketCode: mexico.code, code: e.code } },
      update: {},
      create: { marketCode: mexico.code, code: e.code, name: e.name, shortName: e.shortName, minShareholders: e.minShareholders, allowsCorporateShareholders: e.allowsCorporateShareholders },
    });
  }
  for (const s of mexico.workflow) {
    await db.workflowStage.upsert({
      where: { marketCode_key: { marketCode: mexico.code, key: s.key } },
      update: {},
      create: { marketCode: mexico.code, key: s.key, order: s.order, title: s.title, description: s.description, actor: s.actor, mode: s.mode, requiresEvidence: s.requiresEvidence },
    });
  }
  for (const p of pricingCatalog.packages) {
    const pkg = await db.pricingPackage.upsert({
      where: { marketCode_code: { marketCode: mexico.code, code: p.code } },
      update: {},
      create: { marketCode: mexico.code, code: p.code, name: p.name, summary: p.summary, includes: p.includes, featured: "featured" in p && !!p.featured },
    });
    if ((await db.priceComponent.count({ where: { packageId: pkg.id } })) === 0) {
      for (const [currency, amountMinor] of Object.entries(p.serviceFee)) {
        await db.priceComponent.create({ data: { packageId: pkg.id, kind: "SERVICE_FEE", label: "LAND IT. service fee", currency, amountMinor } });
      }
    }
  }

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
