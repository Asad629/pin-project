-- CreateTable
CREATE TABLE "SimilarPin" (
    "id" TEXT NOT NULL,
    "sourcePinId" TEXT NOT NULL,
    "targetPinId" TEXT NOT NULL,
    "similarityScore" INTEGER NOT NULL,
    "distanceMeters" INTEGER NOT NULL,
    "reason" TEXT,
    "createdAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,

    CONSTRAINT "SimilarPin_pkey" PRIMARY KEY ("id")
);

-- CreateIndex
CREATE INDEX "SimilarPin_sourcePinId_idx" ON "SimilarPin"("sourcePinId");

-- CreateIndex
CREATE INDEX "SimilarPin_targetPinId_idx" ON "SimilarPin"("targetPinId");

-- CreateIndex
CREATE UNIQUE INDEX "SimilarPin_sourcePinId_targetPinId_key" ON "SimilarPin"("sourcePinId", "targetPinId");

-- CreateIndex
CREATE INDEX "Pin_tenantId_levelId_status_deletedAt_createdAt_idx" ON "Pin"("tenantId", "levelId", "status", "deletedAt", "createdAt");

-- AddForeignKey
ALTER TABLE "SimilarPin" ADD CONSTRAINT "SimilarPin_sourcePinId_fkey" FOREIGN KEY ("sourcePinId") REFERENCES "Pin"("id") ON DELETE CASCADE ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "SimilarPin" ADD CONSTRAINT "SimilarPin_targetPinId_fkey" FOREIGN KEY ("targetPinId") REFERENCES "Pin"("id") ON DELETE CASCADE ON UPDATE CASCADE;
