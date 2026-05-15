/*
  Warnings:

  - You are about to drop the column `caseId` on the `Pin` table. All the data in the column will be lost.
  - You are about to drop the column `incidentArrived` on the `Pin` table. All the data in the column will be lost.
  - You are about to drop the column `incidentCleared` on the `Pin` table. All the data in the column will be lost.
  - You are about to drop the column `incidentDispatched` on the `Pin` table. All the data in the column will be lost.
  - You are about to drop the column `incidentFormData` on the `Pin` table. All the data in the column will be lost.
  - You are about to drop the column `incidentNotes` on the `Pin` table. All the data in the column will be lost.
  - You are about to drop the column `incidentSubcategory` on the `Pin` table. All the data in the column will be lost.
  - You are about to drop the column `incidentTimeOfCall` on the `Pin` table. All the data in the column will be lost.
  - You are about to drop the column `incidentType` on the `Pin` table. All the data in the column will be lost.
  - You are about to drop the column `isIncident` on the `Pin` table. All the data in the column will be lost.

*/
-- CreateEnum
CREATE TYPE "IncidentStatus" AS ENUM ('OPEN', 'DISPATCHED', 'EN_ROUTE', 'ON_SCENE', 'CLEARED');

-- CreateEnum
CREATE TYPE "IncidentLogAction" AS ENUM ('CREATED', 'STATUS_CHANGED', 'EDITED', 'REPORT_UPDATED', 'FOLLOWERS_ADDED', 'FOLLOWERS_REMOVED', 'LOCATION_UPDATED', 'EQUIPMENT_LINKED', 'EQUIPMENT_REMOVED', 'CONVERTED_FROM_PIN', 'CLOSED');

-- AlterEnum
-- This migration adds more than one value to an enum.
-- With PostgreSQL versions 11 and earlier, this is not possible
-- in a single migration. This can be worked around by creating
-- multiple migrations, each migration adding only one value to
-- the enum.


ALTER TYPE "NotificationType" ADD VALUE 'INCIDENT_STATUS_CHANGED';
ALTER TYPE "NotificationType" ADD VALUE 'INCIDENT_CLEARED';

-- DropIndex
DROP INDEX "Pin_caseId_key";

-- DropIndex
DROP INDEX "Pin_isIncident_caseId_idx";

-- DropIndex
DROP INDEX "Pin_isIncident_idx";

-- DropIndex
DROP INDEX "Pin_isIncident_incidentType_incidentSubcategory_idx";

-- AlterTable
ALTER TABLE "Note" ADD COLUMN     "incidentId" TEXT;

-- AlterTable
ALTER TABLE "Notification" ADD COLUMN     "incidentId" TEXT;

-- AlterTable
ALTER TABLE "Pin" DROP COLUMN "caseId",
DROP COLUMN "incidentArrived",
DROP COLUMN "incidentCleared",
DROP COLUMN "incidentDispatched",
DROP COLUMN "incidentFormData",
DROP COLUMN "incidentNotes",
DROP COLUMN "incidentSubcategory",
DROP COLUMN "incidentTimeOfCall",
DROP COLUMN "incidentType",
DROP COLUMN "isIncident";

-- CreateTable
CREATE TABLE "Incident" (
    "id" TEXT NOT NULL,
    "createdAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "deletedAt" TIMESTAMP(3),
    "title" TEXT NOT NULL,
    "description" TEXT,
    "coordinates" TEXT,
    "locationId" TEXT,
    "levelId" TEXT,
    "reportedById" TEXT NOT NULL,
    "status" "IncidentStatus" NOT NULL DEFAULT 'OPEN',
    "caseId" TEXT NOT NULL,
    "incidentType" "IncidentType" NOT NULL,
    "incidentSubcategory" TEXT,
    "incidentFormData" JSONB,
    "timeOfCall" TIMESTAMP(3),
    "dispatched" TIMESTAMP(3),
    "enRoute" TIMESTAMP(3),
    "onScene" TIMESTAMP(3),
    "cleared" TIMESTAMP(3),
    "notes" TEXT,
    "equipmentId" TEXT,
    "convertedFromPinId" TEXT,
    "tenantId" TEXT NOT NULL,

    CONSTRAINT "Incident_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "IncidentLog" (
    "id" TEXT NOT NULL,
    "createdAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "incidentId" TEXT NOT NULL,
    "performedById" TEXT,
    "isSystemAction" BOOLEAN NOT NULL DEFAULT false,
    "action" "IncidentLogAction" NOT NULL,
    "oldStatus" "IncidentStatus",
    "newStatus" "IncidentStatus",
    "oldTitle" TEXT,
    "newTitle" TEXT,
    "oldDescription" TEXT,
    "newDescription" TEXT,
    "oldLocationId" TEXT,
    "newLocationId" TEXT,
    "metadata" JSONB,
    "tenantId" TEXT NOT NULL,

    CONSTRAINT "IncidentLog_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "IncidentLogFollower" (
    "id" TEXT NOT NULL,
    "incidentLogId" TEXT NOT NULL,
    "employeeId" TEXT NOT NULL,
    "tenantId" TEXT NOT NULL,

    CONSTRAINT "IncidentLogFollower_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "IncidentCompletion" (
    "id" TEXT NOT NULL,
    "incidentId" TEXT NOT NULL,
    "completedById" TEXT NOT NULL,
    "completedAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "noteContent" TEXT,
    "tenantId" TEXT NOT NULL,

    CONSTRAINT "IncidentCompletion_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "_IncidentFollowers" (
    "A" TEXT NOT NULL,
    "B" TEXT NOT NULL,

    CONSTRAINT "_IncidentFollowers_AB_pkey" PRIMARY KEY ("A","B")
);

-- CreateTable
CREATE TABLE "_IncidentMedia" (
    "A" TEXT NOT NULL,
    "B" TEXT NOT NULL,

    CONSTRAINT "_IncidentMedia_AB_pkey" PRIMARY KEY ("A","B")
);

-- CreateTable
CREATE TABLE "_IncidentCompletionMedia" (
    "A" TEXT NOT NULL,
    "B" TEXT NOT NULL,

    CONSTRAINT "_IncidentCompletionMedia_AB_pkey" PRIMARY KEY ("A","B")
);

-- CreateIndex
CREATE UNIQUE INDEX "Incident_caseId_key" ON "Incident"("caseId");

-- CreateIndex
CREATE UNIQUE INDEX "Incident_convertedFromPinId_key" ON "Incident"("convertedFromPinId");

-- CreateIndex
CREATE INDEX "Incident_tenantId_status_deletedAt_idx" ON "Incident"("tenantId", "status", "deletedAt");

-- CreateIndex
CREATE INDEX "Incident_tenantId_incidentType_deletedAt_idx" ON "Incident"("tenantId", "incidentType", "deletedAt");

-- CreateIndex
CREATE INDEX "Incident_tenantId_idx" ON "Incident"("tenantId");

-- CreateIndex
CREATE INDEX "Incident_locationId_idx" ON "Incident"("locationId");

-- CreateIndex
CREATE INDEX "Incident_levelId_idx" ON "Incident"("levelId");

-- CreateIndex
CREATE INDEX "Incident_reportedById_idx" ON "Incident"("reportedById");

-- CreateIndex
CREATE INDEX "Incident_equipmentId_idx" ON "Incident"("equipmentId");

-- CreateIndex
CREATE INDEX "Incident_deletedAt_idx" ON "Incident"("deletedAt");

-- CreateIndex
CREATE INDEX "Incident_createdAt_idx" ON "Incident"("createdAt");

-- CreateIndex
CREATE INDEX "IncidentLog_tenantId_idx" ON "IncidentLog"("tenantId");

-- CreateIndex
CREATE INDEX "IncidentLog_incidentId_createdAt_idx" ON "IncidentLog"("incidentId", "createdAt");

-- CreateIndex
CREATE INDEX "IncidentLog_performedById_idx" ON "IncidentLog"("performedById");

-- CreateIndex
CREATE INDEX "IncidentLog_action_idx" ON "IncidentLog"("action");

-- CreateIndex
CREATE INDEX "IncidentLog_createdAt_idx" ON "IncidentLog"("createdAt");

-- CreateIndex
CREATE INDEX "IncidentLogFollower_tenantId_idx" ON "IncidentLogFollower"("tenantId");

-- CreateIndex
CREATE INDEX "IncidentLogFollower_incidentLogId_idx" ON "IncidentLogFollower"("incidentLogId");

-- CreateIndex
CREATE INDEX "IncidentLogFollower_employeeId_idx" ON "IncidentLogFollower"("employeeId");

-- CreateIndex
CREATE UNIQUE INDEX "IncidentLogFollower_incidentLogId_employeeId_key" ON "IncidentLogFollower"("incidentLogId", "employeeId");

-- CreateIndex
CREATE UNIQUE INDEX "IncidentCompletion_incidentId_key" ON "IncidentCompletion"("incidentId");

-- CreateIndex
CREATE INDEX "IncidentCompletion_tenantId_idx" ON "IncidentCompletion"("tenantId");

-- CreateIndex
CREATE INDEX "IncidentCompletion_completedById_idx" ON "IncidentCompletion"("completedById");

-- CreateIndex
CREATE INDEX "IncidentCompletion_completedAt_idx" ON "IncidentCompletion"("completedAt");

-- CreateIndex
CREATE INDEX "_IncidentFollowers_B_index" ON "_IncidentFollowers"("B");

-- CreateIndex
CREATE INDEX "_IncidentMedia_B_index" ON "_IncidentMedia"("B");

-- CreateIndex
CREATE INDEX "_IncidentCompletionMedia_B_index" ON "_IncidentCompletionMedia"("B");

-- CreateIndex
CREATE INDEX "Note_incidentId_idx" ON "Note"("incidentId");

-- CreateIndex
CREATE INDEX "Notification_incidentId_idx" ON "Notification"("incidentId");

-- AddForeignKey
ALTER TABLE "Note" ADD CONSTRAINT "Note_incidentId_fkey" FOREIGN KEY ("incidentId") REFERENCES "Incident"("id") ON DELETE SET NULL ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "Notification" ADD CONSTRAINT "Notification_incidentId_fkey" FOREIGN KEY ("incidentId") REFERENCES "Incident"("id") ON DELETE SET NULL ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "Incident" ADD CONSTRAINT "Incident_locationId_fkey" FOREIGN KEY ("locationId") REFERENCES "Locations"("id") ON DELETE SET NULL ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "Incident" ADD CONSTRAINT "Incident_reportedById_fkey" FOREIGN KEY ("reportedById") REFERENCES "Employee"("id") ON DELETE RESTRICT ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "Incident" ADD CONSTRAINT "Incident_equipmentId_fkey" FOREIGN KEY ("equipmentId") REFERENCES "Equipment"("id") ON DELETE SET NULL ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "Incident" ADD CONSTRAINT "Incident_convertedFromPinId_fkey" FOREIGN KEY ("convertedFromPinId") REFERENCES "Pin"("id") ON DELETE SET NULL ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "Incident" ADD CONSTRAINT "Incident_tenantId_fkey" FOREIGN KEY ("tenantId") REFERENCES "Tenant"("id") ON DELETE RESTRICT ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "IncidentLog" ADD CONSTRAINT "IncidentLog_incidentId_fkey" FOREIGN KEY ("incidentId") REFERENCES "Incident"("id") ON DELETE CASCADE ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "IncidentLog" ADD CONSTRAINT "IncidentLog_performedById_fkey" FOREIGN KEY ("performedById") REFERENCES "Employee"("id") ON DELETE CASCADE ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "IncidentLog" ADD CONSTRAINT "IncidentLog_oldLocationId_fkey" FOREIGN KEY ("oldLocationId") REFERENCES "Locations"("id") ON DELETE SET NULL ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "IncidentLog" ADD CONSTRAINT "IncidentLog_newLocationId_fkey" FOREIGN KEY ("newLocationId") REFERENCES "Locations"("id") ON DELETE SET NULL ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "IncidentLog" ADD CONSTRAINT "IncidentLog_tenantId_fkey" FOREIGN KEY ("tenantId") REFERENCES "Tenant"("id") ON DELETE RESTRICT ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "IncidentLogFollower" ADD CONSTRAINT "IncidentLogFollower_incidentLogId_fkey" FOREIGN KEY ("incidentLogId") REFERENCES "IncidentLog"("id") ON DELETE CASCADE ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "IncidentLogFollower" ADD CONSTRAINT "IncidentLogFollower_employeeId_fkey" FOREIGN KEY ("employeeId") REFERENCES "Employee"("id") ON DELETE CASCADE ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "IncidentLogFollower" ADD CONSTRAINT "IncidentLogFollower_tenantId_fkey" FOREIGN KEY ("tenantId") REFERENCES "Tenant"("id") ON DELETE RESTRICT ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "IncidentCompletion" ADD CONSTRAINT "IncidentCompletion_incidentId_fkey" FOREIGN KEY ("incidentId") REFERENCES "Incident"("id") ON DELETE CASCADE ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "IncidentCompletion" ADD CONSTRAINT "IncidentCompletion_completedById_fkey" FOREIGN KEY ("completedById") REFERENCES "Employee"("id") ON DELETE RESTRICT ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "IncidentCompletion" ADD CONSTRAINT "IncidentCompletion_tenantId_fkey" FOREIGN KEY ("tenantId") REFERENCES "Tenant"("id") ON DELETE RESTRICT ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "_IncidentFollowers" ADD CONSTRAINT "_IncidentFollowers_A_fkey" FOREIGN KEY ("A") REFERENCES "Employee"("id") ON DELETE CASCADE ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "_IncidentFollowers" ADD CONSTRAINT "_IncidentFollowers_B_fkey" FOREIGN KEY ("B") REFERENCES "Incident"("id") ON DELETE CASCADE ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "_IncidentMedia" ADD CONSTRAINT "_IncidentMedia_A_fkey" FOREIGN KEY ("A") REFERENCES "Incident"("id") ON DELETE CASCADE ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "_IncidentMedia" ADD CONSTRAINT "_IncidentMedia_B_fkey" FOREIGN KEY ("B") REFERENCES "Media"("id") ON DELETE CASCADE ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "_IncidentCompletionMedia" ADD CONSTRAINT "_IncidentCompletionMedia_A_fkey" FOREIGN KEY ("A") REFERENCES "IncidentCompletion"("id") ON DELETE CASCADE ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "_IncidentCompletionMedia" ADD CONSTRAINT "_IncidentCompletionMedia_B_fkey" FOREIGN KEY ("B") REFERENCES "Media"("id") ON DELETE CASCADE ON UPDATE CASCADE;
