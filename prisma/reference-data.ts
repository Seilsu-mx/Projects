/**
 * Reference data: market configuration from src/config (market, legal entity
 * types, workflow stages, pricing packages). Idempotent and safe in production;
 * runs on every deployment build after migrations, and from the dev seed.
 * Existing rows are left as-is so edits made later in the admin are not overwritten.
 */
import { PrismaClient } from "@prisma/client";
import { mexico } from "../src/config/markets/mexico";
import { pricingCatalog } from "../src/config/pricing";

export async function syncReferenceData(db: PrismaClient) {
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

}

// Run directly: `tsx prisma/reference-data.ts`
if (process.argv[1]?.endsWith("reference-data.ts")) {
  const db = new PrismaClient();
  syncReferenceData(db)
    .then(() => console.log("[reference-data] Market configuration is in sync."))
    .finally(() => db.$disconnect());
}
