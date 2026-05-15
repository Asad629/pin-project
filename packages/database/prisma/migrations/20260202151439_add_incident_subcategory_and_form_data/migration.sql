-- AlterTable
ALTER TABLE "Pin" ADD COLUMN     "incidentFormData" JSONB,
ADD COLUMN     "incidentSubcategory" TEXT;

-- CreateIndex
CREATE INDEX "Pin_isIncident_incidentType_incidentSubcategory_idx" ON "Pin"("isIncident", "incidentType", "incidentSubcategory");
