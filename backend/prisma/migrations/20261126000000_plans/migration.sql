-- CreateEnum
CREATE TYPE "Tier" AS ENUM ('FREE', 'GOLD', 'DIAMOND');

-- CreateEnum
CREATE TYPE "PaymentStatus" AS ENUM ('CREATED', 'PAID', 'FAILED', 'EXPIRED', 'REFUND_PENDING', 'REFUNDED');

-- AlterTable
ALTER TABLE "Problem" ADD COLUMN     "access" "Tier" NOT NULL DEFAULT 'FREE';

-- AlterTable
ALTER TABLE "Course" ADD COLUMN     "access" "Tier" NOT NULL DEFAULT 'FREE',
ADD COLUMN     "freeLessons" INTEGER NOT NULL DEFAULT 0;

-- CreateTable
CREATE TABLE "Plan" (
    "tier" "Tier" NOT NULL,
    "name" TEXT NOT NULL,
    "tagline" TEXT NOT NULL,
    "perks" TEXT[],
    "runtimeProfileId" TEXT,
    "updatedAt" TIMESTAMP(3) NOT NULL,

    CONSTRAINT "Plan_pkey" PRIMARY KEY ("tier")
);

-- CreateTable
CREATE TABLE "Pass" (
    "id" TEXT NOT NULL,
    "tier" "Tier" NOT NULL,
    "label" TEXT NOT NULL,
    "days" INTEGER NOT NULL,
    "pricePaise" INTEGER NOT NULL,
    "comparePaise" INTEGER,
    "active" BOOLEAN NOT NULL DEFAULT true,
    "position" INTEGER NOT NULL DEFAULT 0,
    "createdAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "updatedAt" TIMESTAMP(3) NOT NULL,

    CONSTRAINT "Pass_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "Payment" (
    "id" TEXT NOT NULL,
    "userId" UUID,
    "passId" TEXT NOT NULL,
    "tier" "Tier" NOT NULL,
    "label" TEXT NOT NULL,
    "days" INTEGER NOT NULL,
    "amountPaise" INTEGER NOT NULL,
    "status" "PaymentStatus" NOT NULL DEFAULT 'CREATED',
    "razorpayOrderId" TEXT NOT NULL,
    "razorpayPaymentId" TEXT,
    "razorpayRefundId" TEXT,
    "paidAt" TIMESTAMP(3),
    "refundRequestedAt" TIMESTAMP(3),
    "refundedAt" TIMESTAMP(3),
    "createdAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "updatedAt" TIMESTAMP(3) NOT NULL,

    CONSTRAINT "Payment_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "MembershipTime" (
    "userId" UUID NOT NULL,
    "tier" "Tier" NOT NULL,
    "until" TIMESTAMP(3) NOT NULL,

    CONSTRAINT "MembershipTime_pkey" PRIMARY KEY ("userId","tier")
);

-- CreateIndex
CREATE INDEX "Pass_tier_position_idx" ON "Pass"("tier", "position");

-- CreateIndex
CREATE UNIQUE INDEX "Payment_razorpayOrderId_key" ON "Payment"("razorpayOrderId");

-- CreateIndex
CREATE UNIQUE INDEX "Payment_razorpayPaymentId_key" ON "Payment"("razorpayPaymentId");

-- CreateIndex
CREATE UNIQUE INDEX "Payment_razorpayRefundId_key" ON "Payment"("razorpayRefundId");

-- CreateIndex
CREATE INDEX "Payment_userId_createdAt_idx" ON "Payment"("userId", "createdAt");

-- CreateIndex
CREATE INDEX "Payment_status_createdAt_idx" ON "Payment"("status", "createdAt");

-- AddForeignKey
ALTER TABLE "Plan" ADD CONSTRAINT "Plan_runtimeProfileId_fkey" FOREIGN KEY ("runtimeProfileId") REFERENCES "RuntimeProfile"("id") ON DELETE SET NULL ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "Pass" ADD CONSTRAINT "Pass_tier_fkey" FOREIGN KEY ("tier") REFERENCES "Plan"("tier") ON DELETE RESTRICT ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "Payment" ADD CONSTRAINT "Payment_userId_fkey" FOREIGN KEY ("userId") REFERENCES "Profile"("id") ON DELETE SET NULL ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "Payment" ADD CONSTRAINT "Payment_passId_fkey" FOREIGN KEY ("passId") REFERENCES "Pass"("id") ON DELETE RESTRICT ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "MembershipTime" ADD CONSTRAINT "MembershipTime_userId_fkey" FOREIGN KEY ("userId") REFERENCES "Profile"("id") ON DELETE CASCADE ON UPDATE CASCADE;


-- Keep the new tables out of the Supabase Data API (see init migration).
ALTER TABLE "Plan" ENABLE ROW LEVEL SECURITY;
ALTER TABLE "Pass" ENABLE ROW LEVEL SECURITY;
ALTER TABLE "Payment" ENABLE ROW LEVEL SECURITY;
ALTER TABLE "MembershipTime" ENABLE ROW LEVEL SECURITY;

-- Every tier has a plan row from the start; names, perks and prices are edited in admin.
INSERT INTO "Plan" ("tier", "name", "tagline", "perks", "updatedAt") VALUES
  ('FREE', 'Free', 'Everything you need to start coding.',
    ARRAY['Free courses and the first lessons of every course', 'Free puzzles and drills', 'Projects in every language', 'Standard lab limits'], CURRENT_TIMESTAMP),
  ('GOLD', 'Gold', 'The beginner path, fully unlocked.',
    ARRAY['Everything in Free', 'Gold courses, puzzles and drills', 'Standard lab limits'], CURRENT_TIMESTAMP),
  ('DIAMOND', 'Diamond', 'Every course and problem, with more room to run code.',
    ARRAY['Everything in Gold', 'Every course, puzzle and drill', 'Higher lab limits'], CURRENT_TIMESTAMP);
