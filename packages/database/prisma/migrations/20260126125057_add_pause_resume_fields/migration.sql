-- AlterEnum
-- This migration adds more than one value to an enum.
-- With PostgreSQL versions 11 and earlier, this is not possible
-- in a single migration. This can be worked around by creating
-- multiple migrations, each migration adding only one value to
-- the enum.


ALTER TYPE "PinLogAction" ADD VALUE 'SERIES_PAUSED';
ALTER TYPE "PinLogAction" ADD VALUE 'SERIES_RESUMED';

-- AlterTable
ALTER TABLE "PinRecurrence" ADD COLUMN     "pausedAt" TIMESTAMP(3),
ADD COLUMN     "pausedById" TEXT;

-- CreateIndex
CREATE INDEX "PinRecurrence_pausedAt_idx" ON "PinRecurrence"("pausedAt");

-- AddForeignKey
ALTER TABLE "PinRecurrence" ADD CONSTRAINT "PinRecurrence_pausedById_fkey" FOREIGN KEY ("pausedById") REFERENCES "Employee"("id") ON DELETE SET NULL ON UPDATE CASCADE;
