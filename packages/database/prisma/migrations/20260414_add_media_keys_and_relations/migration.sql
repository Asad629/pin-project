-- AlterTable
ALTER TABLE "Media" ADD COLUMN     "key" TEXT;

-- CreateIndex
CREATE INDEX "Media_key_idx" ON "Media"("key");
