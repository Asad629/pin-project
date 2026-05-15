-- AlterEnum
ALTER TYPE "PinTrigger" ADD VALUE 'EOL_REMINDER';

-- CreateIndex
CREATE INDEX "Equipment_endOfLifeDate_idx" ON "Equipment"("endOfLifeDate");
