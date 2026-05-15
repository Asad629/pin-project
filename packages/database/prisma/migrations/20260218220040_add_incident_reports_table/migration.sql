/*
  Warnings:

  - You are about to drop the column `incidentFormData` on the `Incident` table. All the data in the column will be lost.

*/
-- AlterEnum
-- This migration adds more than one value to an enum.
-- With PostgreSQL versions 11 and earlier, this is not possible
-- in a single migration. This can be worked around by creating
-- multiple migrations, each migration adding only one value to
-- the enum.


ALTER TYPE "IncidentLogAction" ADD VALUE 'REPORT_CREATED';
ALTER TYPE "IncidentLogAction" ADD VALUE 'REPORT_DELETED';

-- CreateTable
CREATE TABLE "IncidentReport" (
    "id" TEXT NOT NULL,
    "incidentId" TEXT NOT NULL,
    "reportNumber" INTEGER NOT NULL,
    "formData" JSONB,
    "createdById" TEXT NOT NULL,
    "updatedById" TEXT,
    "createdAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "updatedAt" TIMESTAMP(3) NOT NULL,
    "tenantId" TEXT NOT NULL,

    CONSTRAINT "IncidentReport_pkey" PRIMARY KEY ("id")
);

-- CreateIndex
CREATE INDEX "IncidentReport_incidentId_createdAt_idx" ON "IncidentReport"("incidentId", "createdAt");

-- CreateIndex
CREATE INDEX "IncidentReport_tenantId_idx" ON "IncidentReport"("tenantId");

-- CreateIndex
CREATE INDEX "IncidentReport_createdById_idx" ON "IncidentReport"("createdById");

-- CreateIndex
CREATE UNIQUE INDEX "IncidentReport_incidentId_reportNumber_key" ON "IncidentReport"("incidentId", "reportNumber");

-- AddForeignKey
ALTER TABLE "IncidentReport" ADD CONSTRAINT "IncidentReport_incidentId_fkey" FOREIGN KEY ("incidentId") REFERENCES "Incident"("id") ON DELETE CASCADE ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "IncidentReport" ADD CONSTRAINT "IncidentReport_createdById_fkey" FOREIGN KEY ("createdById") REFERENCES "Employee"("id") ON DELETE RESTRICT ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "IncidentReport" ADD CONSTRAINT "IncidentReport_updatedById_fkey" FOREIGN KEY ("updatedById") REFERENCES "Employee"("id") ON DELETE SET NULL ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "IncidentReport" ADD CONSTRAINT "IncidentReport_tenantId_fkey" FOREIGN KEY ("tenantId") REFERENCES "Tenant"("id") ON DELETE RESTRICT ON UPDATE CASCADE;

-- Migrate existing incidentFormData to IncidentReport table (BEFORE column drop)
INSERT INTO "IncidentReport" ("id", "incidentId", "reportNumber", "formData", "createdById", "createdAt", "updatedAt", "tenantId")
SELECT
  gen_random_uuid(), i."id", 1, i."incidentFormData", i."reportedById", i."createdAt", NOW(), i."tenantId"
FROM "Incident" i
WHERE i."incidentFormData" IS NOT NULL AND i."deletedAt" IS NULL;

-- AlterTable
ALTER TABLE "Incident" DROP COLUMN "incidentFormData";
