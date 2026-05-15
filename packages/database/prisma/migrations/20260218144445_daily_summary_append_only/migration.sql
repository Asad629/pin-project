-- DropIndex
DROP INDEX "DailySummary_tenantId_date_key";

-- CreateIndex
CREATE INDEX "DailySummary_tenantId_date_idx" ON "DailySummary"("tenantId", "date");
