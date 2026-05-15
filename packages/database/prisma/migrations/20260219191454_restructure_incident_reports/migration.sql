/*
  Warnings:

  - You are about to drop the column `formData` on the `IncidentReport` table. All the data in the column will be lost.

*/
-- CreateEnum
CREATE TYPE "IncidentReportPersonRole" AS ENUM ('REPORTER', 'INJURED_PARTY', 'WITNESS', 'SUSPECT', 'OTHER');

-- AlterTable
ALTER TABLE "IncidentReport" DROP COLUMN "formData",
ADD COLUMN     "cctvFootageBookmarked" BOOLEAN NOT NULL DEFAULT false,
ADD COLUMN     "incidentDetails" TEXT,
ADD COLUMN     "lawEnforcementNeeded" BOOLEAN NOT NULL DEFAULT false,
ADD COLUMN     "officerBadgeNumber" TEXT,
ADD COLUMN     "officerName" TEXT,
ADD COLUMN     "partiesNotified" TEXT,
ADD COLUMN     "propertyDamageItems" TEXT,
ADD COLUMN     "propertyDamageValue" TEXT,
ADD COLUMN     "signedRMA" BOOLEAN NOT NULL DEFAULT false,
ADD COLUMN     "timeOfIncident" TIMESTAMP(3),
ADD COLUMN     "transportedToHospital" BOOLEAN NOT NULL DEFAULT false,
ADD COLUMN     "trespassNoticeIssued" BOOLEAN NOT NULL DEFAULT false,
ADD COLUMN     "vehicleDescription" TEXT,
ADD COLUMN     "vehiclePlateNumber" TEXT,
ADD COLUMN     "vehicleState" TEXT;

-- CreateTable
CREATE TABLE "IncidentReportPerson" (
    "id" TEXT NOT NULL,
    "incidentReportId" TEXT NOT NULL,
    "role" "IncidentReportPersonRole" NOT NULL,
    "name" TEXT NOT NULL,
    "phoneEmail" TEXT,
    "otherInformation" TEXT,
    "tenantId" TEXT NOT NULL,

    CONSTRAINT "IncidentReportPerson_pkey" PRIMARY KEY ("id")
);

-- CreateIndex
CREATE INDEX "IncidentReportPerson_incidentReportId_idx" ON "IncidentReportPerson"("incidentReportId");

-- CreateIndex
CREATE INDEX "IncidentReportPerson_tenantId_idx" ON "IncidentReportPerson"("tenantId");

-- AddForeignKey
ALTER TABLE "IncidentReportPerson" ADD CONSTRAINT "IncidentReportPerson_incidentReportId_fkey" FOREIGN KEY ("incidentReportId") REFERENCES "IncidentReport"("id") ON DELETE CASCADE ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "IncidentReportPerson" ADD CONSTRAINT "IncidentReportPerson_tenantId_fkey" FOREIGN KEY ("tenantId") REFERENCES "Tenant"("id") ON DELETE RESTRICT ON UPDATE CASCADE;
