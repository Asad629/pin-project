-- AlterTable
ALTER TABLE "UserDevice" ADD COLUMN     "active" BOOLEAN NOT NULL DEFAULT true,
ADD COLUMN     "deactivatedAt" TIMESTAMP(3);

-- CreateIndex
CREATE INDEX "UserDevice_active_idx" ON "UserDevice"("active");
