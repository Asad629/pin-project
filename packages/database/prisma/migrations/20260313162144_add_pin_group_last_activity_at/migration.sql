-- AlterTable
ALTER TABLE "PinGroup" ADD COLUMN     "lastActivityAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP;

-- CreateIndex
CREATE INDEX "PinGroup_lastActivityAt_idx" ON "PinGroup"("lastActivityAt");
