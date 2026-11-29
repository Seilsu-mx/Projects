-- AlterTable
ALTER TABLE "Company" ADD COLUMN     "additionalServices" TEXT[],
ADD COLUMN     "localLegalRep" BOOLEAN NOT NULL DEFAULT false;

-- AlterTable
ALTER TABLE "Document" ADD COLUMN     "originalName" TEXT,
ADD COLUMN     "required" BOOLEAN NOT NULL DEFAULT false;

-- AlterTable
ALTER TABLE "User" ADD COLUMN     "sessionVersion" INTEGER NOT NULL DEFAULT 0;
