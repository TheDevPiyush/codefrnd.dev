-- CreateEnum
CREATE TYPE "RunOutcome" AS ENUM ('OK', 'COMPILE_ERROR', 'RUNTIME_ERROR', 'TIMEOUT', 'ERROR');

-- CreateTable
CREATE TABLE "LabRun" (
    "id" UUID NOT NULL,
    "userId" UUID NOT NULL,
    "workspaceId" TEXT,
    "language" TEXT NOT NULL,
    "outcome" "RunOutcome" NOT NULL,
    "exitCode" INTEGER,
    "durationMs" INTEGER NOT NULL,
    "finishedAt" TIMESTAMP(3) NOT NULL,

    CONSTRAINT "LabRun_pkey" PRIMARY KEY ("id")
);

-- CreateIndex
CREATE INDEX "LabRun_userId_finishedAt_idx" ON "LabRun"("userId", "finishedAt");

-- AddForeignKey
ALTER TABLE "LabRun" ADD CONSTRAINT "LabRun_userId_fkey" FOREIGN KEY ("userId") REFERENCES "Profile"("id") ON DELETE CASCADE ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "LabRun" ADD CONSTRAINT "LabRun_workspaceId_fkey" FOREIGN KEY ("workspaceId") REFERENCES "Workspace"("id") ON DELETE SET NULL ON UPDATE CASCADE;


ALTER TABLE "LabRun" ENABLE ROW LEVEL SECURITY;
