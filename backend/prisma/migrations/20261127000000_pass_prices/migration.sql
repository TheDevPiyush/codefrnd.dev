-- A pass is now a length of time with a price for each paid tier, instead of belonging to one tier.

-- CreateTable
CREATE TABLE "PassPrice" (
    "passId" TEXT NOT NULL,
    "tier" "Tier" NOT NULL,
    "pricePaise" INTEGER NOT NULL,
    "comparePaise" INTEGER,

    CONSTRAINT "PassPrice_pkey" PRIMARY KEY ("passId","tier")
);

-- Each existing pass keeps its price, on the tier it was made for.
INSERT INTO "PassPrice" ("passId", "tier", "pricePaise", "comparePaise")
SELECT "id", "tier", "pricePaise", "comparePaise" FROM "Pass";

-- DropForeignKey
ALTER TABLE "Pass" DROP CONSTRAINT "Pass_tier_fkey";

-- DropIndex
DROP INDEX "Pass_tier_position_idx";

-- AlterTable
ALTER TABLE "Pass" DROP COLUMN "comparePaise",
DROP COLUMN "pricePaise",
DROP COLUMN "tier";

-- CreateIndex
CREATE INDEX "Pass_position_idx" ON "Pass"("position");

-- AddForeignKey
ALTER TABLE "PassPrice" ADD CONSTRAINT "PassPrice_passId_fkey" FOREIGN KEY ("passId") REFERENCES "Pass"("id") ON DELETE CASCADE ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "PassPrice" ADD CONSTRAINT "PassPrice_tier_fkey" FOREIGN KEY ("tier") REFERENCES "Plan"("tier") ON DELETE RESTRICT ON UPDATE CASCADE;

-- Keep the new table out of the Supabase Data API (see init migration).
ALTER TABLE "PassPrice" ENABLE ROW LEVEL SECURITY;
