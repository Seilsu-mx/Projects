-- AlterTable
ALTER TABLE "CaseStage" ADD COLUMN     "completedAt" TIMESTAMP(3);

-- AlterTable
ALTER TABLE "Document" ADD COLUMN     "stageKey" TEXT,
ADD COLUMN     "uploadedById" TEXT;

-- AlterTable
ALTER TABLE "PriceComponent" ADD COLUMN     "description" TEXT,
ADD COLUMN     "marketCode" TEXT,
ADD COLUMN     "sortOrder" INTEGER NOT NULL DEFAULT 0;

-- AlterTable
ALTER TABLE "PricingPackage" ADD COLUMN     "footnote" TEXT;

-- AlterTable
ALTER TABLE "Provider" ADD COLUMN     "notes" TEXT,
ADD COLUMN     "verifiedById" TEXT;
