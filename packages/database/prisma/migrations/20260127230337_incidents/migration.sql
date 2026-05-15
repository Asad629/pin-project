/*
  Warnings:

  - A unique constraint covering the columns `[caseId]` on the table `Pin` will be added. If there are existing duplicate values, this will fail.

*/
-- CreateEnum
CREATE TYPE "IncidentType" AS ENUM ('SECURITY', 'SAFETY', 'MEDICAL');

-- AlterEnum
-- This migration adds more than one value to an enum.
-- With PostgreSQL versions 11 and earlier, this is not possible
-- in a single migration. This can be worked around by creating
-- multiple migrations, each migration adding only one value to
-- the enum.


ALTER TYPE "PinLogAction" ADD VALUE 'CONVERTED_TO_INCIDENT';
ALTER TYPE "PinLogAction" ADD VALUE 'INCIDENT_REPORT_UPDATED';

-- AlterTable
ALTER TABLE "Department" ADD COLUMN     "isIncidentsTeam" BOOLEAN NOT NULL DEFAULT false;

-- AlterTable
ALTER TABLE "Pin" ADD COLUMN     "caseId" TEXT,
ADD COLUMN     "convertedFromPinAt" TIMESTAMP(3),
ADD COLUMN     "incidentArrived" TIMESTAMP(3),
ADD COLUMN     "incidentCleared" TIMESTAMP(3),
ADD COLUMN     "incidentDispatched" TIMESTAMP(3),
ADD COLUMN     "incidentNotes" TEXT,
ADD COLUMN     "incidentTimeOfCall" TIMESTAMP(3),
ADD COLUMN     "incidentType" "IncidentType",
ADD COLUMN     "isIncident" BOOLEAN NOT NULL DEFAULT false;

-- CreateTable
CREATE TABLE "CaseIdCounter" (
    "tenantId" TEXT NOT NULL,
    "year" INTEGER NOT NULL,
    "counter" INTEGER NOT NULL DEFAULT 0,

    CONSTRAINT "CaseIdCounter_pkey" PRIMARY KEY ("tenantId","year")
);

-- CreateIndex
CREATE INDEX "CaseIdCounter_tenantId_idx" ON "CaseIdCounter"("tenantId");

-- CreateIndex
CREATE INDEX "Department_isIncidentsTeam_idx" ON "Department"("isIncidentsTeam");

-- CreateIndex
CREATE UNIQUE INDEX "Pin_caseId_key" ON "Pin"("caseId");

-- CreateIndex
CREATE INDEX "Pin_isIncident_caseId_idx" ON "Pin"("isIncident", "caseId");

-- CreateIndex
CREATE INDEX "Pin_isIncident_departmentId_idx" ON "Pin"("isIncident", "departmentId");

-- AddForeignKey
ALTER TABLE "CaseIdCounter" ADD CONSTRAINT "CaseIdCounter_tenantId_fkey" FOREIGN KEY ("tenantId") REFERENCES "Tenant"("id") ON DELETE CASCADE ON UPDATE CASCADE;
