-- CreateEnum
CREATE TYPE "CohortStatus" AS ENUM ('DRAFT', 'ACTIVE', 'ARCHIVED');

-- CreateEnum
CREATE TYPE "ApplicationStatus" AS ENUM ('APPLIED', 'PAYMENT_PENDING', 'ENROLLED', 'REJECTED', 'CANCELLED');

-- The paid tiers become the cohort tracks. Renaming keeps every row that's already marked.
ALTER TYPE "Tier" RENAME VALUE 'GOLD' TO 'ZS';
ALTER TYPE "Tier" RENAME VALUE 'DIAMOND' TO 'SS';

-- Passes are gone. The only payments so far were tests of them, and so was the time they gave.
DELETE FROM "Payment";
DELETE FROM "MembershipTime";

-- DropForeignKey
ALTER TABLE "PassPrice" DROP CONSTRAINT "PassPrice_passId_fkey";

-- DropForeignKey
ALTER TABLE "PassPrice" DROP CONSTRAINT "PassPrice_tier_fkey";

-- DropForeignKey
ALTER TABLE "Payment" DROP CONSTRAINT "Payment_passId_fkey";

-- AlterTable
ALTER TABLE "Plan" ADD COLUMN     "accessDaysAfterEnd" INTEGER NOT NULL DEFAULT 30;

-- AlterTable
ALTER TABLE "Payment" DROP COLUMN "days",
DROP COLUMN "passId",
ADD COLUMN     "cohortApplicationId" TEXT;

-- DropTable
DROP TABLE "Pass";

-- DropTable
DROP TABLE "PassPrice";

-- CreateTable
CREATE TABLE "Cohort" (
    "id" TEXT NOT NULL,
    "tier" "Tier" NOT NULL,
    "title" TEXT NOT NULL,
    "description" TEXT NOT NULL DEFAULT '',
    "imageUrl" TEXT,
    "project" TEXT,
    "pricePaise" INTEGER NOT NULL,
    "comparePaise" INTEGER,
    "startsAt" TIMESTAMP(3),
    "endsAt" TIMESTAMP(3),
    "timing" TEXT NOT NULL DEFAULT '',
    "classLink" TEXT,
    "status" "CohortStatus" NOT NULL DEFAULT 'DRAFT',
    "createdById" UUID,
    "createdAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "updatedAt" TIMESTAMP(3) NOT NULL,

    CONSTRAINT "Cohort_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "CohortApplication" (
    "id" TEXT NOT NULL,
    "cohortId" TEXT NOT NULL,
    "userId" UUID NOT NULL,
    "name" TEXT NOT NULL,
    "email" TEXT NOT NULL,
    "phone" TEXT NOT NULL,
    "reason" TEXT NOT NULL DEFAULT '',
    "note" TEXT NOT NULL DEFAULT '',
    "status" "ApplicationStatus" NOT NULL DEFAULT 'APPLIED',
    "reviewedAt" TIMESTAMP(3),
    "paidAt" TIMESTAMP(3),
    "createdAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "updatedAt" TIMESTAMP(3) NOT NULL,

    CONSTRAINT "CohortApplication_pkey" PRIMARY KEY ("id")
);

-- CreateIndex
CREATE INDEX "Cohort_tier_status_idx" ON "Cohort"("tier", "status");

-- CreateIndex
CREATE INDEX "CohortApplication_cohortId_status_createdAt_idx" ON "CohortApplication"("cohortId", "status", "createdAt");

-- CreateIndex
CREATE INDEX "CohortApplication_userId_status_idx" ON "CohortApplication"("userId", "status");

-- CreateIndex
CREATE UNIQUE INDEX "CohortApplication_cohortId_userId_key" ON "CohortApplication"("cohortId", "userId");

-- CreateIndex
CREATE INDEX "Payment_cohortApplicationId_idx" ON "Payment"("cohortApplicationId");

-- AddForeignKey
ALTER TABLE "Payment" ADD CONSTRAINT "Payment_cohortApplicationId_fkey" FOREIGN KEY ("cohortApplicationId") REFERENCES "CohortApplication"("id") ON DELETE SET NULL ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "Cohort" ADD CONSTRAINT "Cohort_createdById_fkey" FOREIGN KEY ("createdById") REFERENCES "Profile"("id") ON DELETE SET NULL ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "CohortApplication" ADD CONSTRAINT "CohortApplication_cohortId_fkey" FOREIGN KEY ("cohortId") REFERENCES "Cohort"("id") ON DELETE CASCADE ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "CohortApplication" ADD CONSTRAINT "CohortApplication_userId_fkey" FOREIGN KEY ("userId") REFERENCES "Profile"("id") ON DELETE CASCADE ON UPDATE CASCADE;

-- At most one active cohort per track.
CREATE UNIQUE INDEX "Cohort_one_active_per_tier" ON "Cohort"("tier") WHERE "status" = 'ACTIVE';

UPDATE "Plan" SET "name" = 'Zero to Syntax',
  "tagline" = 'The live beginner cohort: from your first line of code to solid basics.',
  "perks" = ARRAY['Live classes with Piyush', 'Everything in Free', 'Zero to Syntax courses, puzzles and drills', 'More room to run code']
  WHERE "tier" = 'ZS';
UPDATE "Plan" SET "name" = 'Syntax to Server',
  "tagline" = 'The live builder cohort: real systems, one production project, deployed.',
  "perks" = ARRAY['Live classes with Piyush', 'Everything in Zero to Syntax', 'Every course, puzzle and drill', 'The highest lab limits']
  WHERE "tier" = 'SS';
UPDATE "Plan" SET "perks" = ARRAY['Free courses and the first lessons of every course', 'Free puzzles and drills', 'An editor beside every lesson and problem', 'Standard lab limits']
  WHERE "tier" = 'FREE';

ALTER TABLE "Cohort" ENABLE ROW LEVEL SECURITY;
ALTER TABLE "CohortApplication" ENABLE ROW LEVEL SECURITY;
