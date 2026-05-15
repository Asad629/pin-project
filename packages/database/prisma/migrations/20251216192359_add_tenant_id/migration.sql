-- DropIndex
DROP INDEX "Department_name_key";

-- DropIndex
DROP INDEX "EquipmentType_name_key";

-- DropIndex
DROP INDEX "Manufacturer_name_key";

-- AlterTable
ALTER TABLE "ChecklistItem" ADD COLUMN     "tenantId" TEXT;

-- AlterTable
ALTER TABLE "Department" ADD COLUMN     "tenantId" TEXT;

-- AlterTable
ALTER TABLE "Employee" ADD COLUMN     "tenantId" TEXT;

-- AlterTable
ALTER TABLE "Equipment" ADD COLUMN     "tenantId" TEXT;

-- AlterTable
ALTER TABLE "EquipmentType" ADD COLUMN     "tenantId" TEXT;

-- AlterTable
ALTER TABLE "FormField" ADD COLUMN     "tenantId" TEXT;

-- AlterTable
ALTER TABLE "FormFieldValue" ADD COLUMN     "tenantId" TEXT;

-- AlterTable
ALTER TABLE "Incident" ADD COLUMN     "tenantId" TEXT;

-- AlterTable
ALTER TABLE "IncidentDailyReminder" ADD COLUMN     "tenantId" TEXT;

-- AlterTable
ALTER TABLE "LocationSyncLog" ADD COLUMN     "tenantId" TEXT;

-- AlterTable
ALTER TABLE "Locations" ADD COLUMN     "tenantId" TEXT;

-- AlterTable
ALTER TABLE "Manufacturer" ADD COLUMN     "tenantId" TEXT;

-- AlterTable
ALTER TABLE "Media" ADD COLUMN     "tenantId" TEXT;

-- AlterTable
ALTER TABLE "Note" ADD COLUMN     "tenantId" TEXT;

-- AlterTable
ALTER TABLE "NoteFlag" ADD COLUMN     "tenantId" TEXT;

-- AlterTable
ALTER TABLE "NoteMention" ADD COLUMN     "tenantId" TEXT;

-- AlterTable
ALTER TABLE "NoteView" ADD COLUMN     "tenantId" TEXT;

-- AlterTable
ALTER TABLE "Notification" ADD COLUMN     "tenantId" TEXT;

-- AlterTable
ALTER TABLE "PinCompletion" ADD COLUMN     "tenantId" TEXT;

-- AlterTable
ALTER TABLE "PinLog" ADD COLUMN     "tenantId" TEXT;

-- AlterTable
ALTER TABLE "PinLogFollower" ADD COLUMN     "tenantId" TEXT;

-- AlterTable
ALTER TABLE "PinRecurrence" ADD COLUMN     "tenantId" TEXT;

-- AlterTable
ALTER TABLE "PushToken" ADD COLUMN     "tenantId" TEXT;

-- CreateTable
CREATE TABLE "Tenant" (
    "id" TEXT NOT NULL,
    "createdAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "updatedAt" TIMESTAMP(3) NOT NULL,
    "name" TEXT NOT NULL,
    "code" TEXT NOT NULL,
    "mappedInMapId" TEXT NOT NULL,
    "mappedInClientId" TEXT NOT NULL,
    "mappedInClientSecret" TEXT NOT NULL,
    "active" BOOLEAN NOT NULL DEFAULT true,
    "plan" TEXT NOT NULL DEFAULT 'standard',

    CONSTRAINT "Tenant_pkey" PRIMARY KEY ("id")
);

-- CreateIndex
CREATE UNIQUE INDEX "Tenant_code_key" ON "Tenant"("code");

-- CreateIndex
CREATE INDEX "ChecklistItem_tenantId_idx" ON "ChecklistItem"("tenantId");

-- CreateIndex
CREATE INDEX "Department_tenantId_idx" ON "Department"("tenantId");

-- CreateIndex
CREATE INDEX "Employee_tenantId_idx" ON "Employee"("tenantId");

-- CreateIndex
CREATE INDEX "Equipment_tenantId_idx" ON "Equipment"("tenantId");

-- CreateIndex
CREATE INDEX "EquipmentType_tenantId_idx" ON "EquipmentType"("tenantId");

-- CreateIndex
CREATE INDEX "FormField_tenantId_idx" ON "FormField"("tenantId");

-- CreateIndex
CREATE INDEX "FormFieldValue_tenantId_idx" ON "FormFieldValue"("tenantId");

-- CreateIndex
CREATE INDEX "Incident_tenantId_idx" ON "Incident"("tenantId");

-- CreateIndex
CREATE INDEX "IncidentDailyReminder_tenantId_idx" ON "IncidentDailyReminder"("tenantId");

-- CreateIndex
CREATE INDEX "LocationSyncLog_tenantId_idx" ON "LocationSyncLog"("tenantId");

-- CreateIndex
CREATE INDEX "Locations_tenantId_idx" ON "Locations"("tenantId");

-- CreateIndex
CREATE INDEX "Manufacturer_tenantId_idx" ON "Manufacturer"("tenantId");

-- CreateIndex
CREATE INDEX "Media_tenantId_idx" ON "Media"("tenantId");

-- CreateIndex
CREATE INDEX "Note_tenantId_idx" ON "Note"("tenantId");

-- CreateIndex
CREATE INDEX "NoteFlag_tenantId_idx" ON "NoteFlag"("tenantId");

-- CreateIndex
CREATE INDEX "NoteMention_tenantId_idx" ON "NoteMention"("tenantId");

-- CreateIndex
CREATE INDEX "NoteView_tenantId_idx" ON "NoteView"("tenantId");

-- CreateIndex
CREATE INDEX "Notification_tenantId_idx" ON "Notification"("tenantId");

-- CreateIndex
CREATE INDEX "PinCompletion_tenantId_idx" ON "PinCompletion"("tenantId");

-- CreateIndex
CREATE INDEX "PinLog_tenantId_idx" ON "PinLog"("tenantId");

-- CreateIndex
CREATE INDEX "PinLogFollower_tenantId_idx" ON "PinLogFollower"("tenantId");

-- CreateIndex
CREATE INDEX "PinRecurrence_tenantId_idx" ON "PinRecurrence"("tenantId");

-- CreateIndex
CREATE INDEX "PushToken_tenantId_idx" ON "PushToken"("tenantId");

-- AddForeignKey
ALTER TABLE "Employee" ADD CONSTRAINT "Employee_tenantId_fkey" FOREIGN KEY ("tenantId") REFERENCES "Tenant"("id") ON DELETE SET NULL ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "PushToken" ADD CONSTRAINT "PushToken_tenantId_fkey" FOREIGN KEY ("tenantId") REFERENCES "Tenant"("id") ON DELETE SET NULL ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "Incident" ADD CONSTRAINT "Incident_tenantId_fkey" FOREIGN KEY ("tenantId") REFERENCES "Tenant"("id") ON DELETE SET NULL ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "Department" ADD CONSTRAINT "Department_tenantId_fkey" FOREIGN KEY ("tenantId") REFERENCES "Tenant"("id") ON DELETE SET NULL ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "Note" ADD CONSTRAINT "Note_tenantId_fkey" FOREIGN KEY ("tenantId") REFERENCES "Tenant"("id") ON DELETE SET NULL ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "NoteView" ADD CONSTRAINT "NoteView_tenantId_fkey" FOREIGN KEY ("tenantId") REFERENCES "Tenant"("id") ON DELETE SET NULL ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "NoteFlag" ADD CONSTRAINT "NoteFlag_tenantId_fkey" FOREIGN KEY ("tenantId") REFERENCES "Tenant"("id") ON DELETE SET NULL ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "PinLog" ADD CONSTRAINT "PinLog_tenantId_fkey" FOREIGN KEY ("tenantId") REFERENCES "Tenant"("id") ON DELETE SET NULL ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "PinLogFollower" ADD CONSTRAINT "PinLogFollower_tenantId_fkey" FOREIGN KEY ("tenantId") REFERENCES "Tenant"("id") ON DELETE SET NULL ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "IncidentDailyReminder" ADD CONSTRAINT "IncidentDailyReminder_tenantId_fkey" FOREIGN KEY ("tenantId") REFERENCES "Tenant"("id") ON DELETE SET NULL ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "Notification" ADD CONSTRAINT "Notification_tenantId_fkey" FOREIGN KEY ("tenantId") REFERENCES "Tenant"("id") ON DELETE SET NULL ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "PinRecurrence" ADD CONSTRAINT "PinRecurrence_tenantId_fkey" FOREIGN KEY ("tenantId") REFERENCES "Tenant"("id") ON DELETE SET NULL ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "PinCompletion" ADD CONSTRAINT "PinCompletion_tenantId_fkey" FOREIGN KEY ("tenantId") REFERENCES "Tenant"("id") ON DELETE SET NULL ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "NoteMention" ADD CONSTRAINT "NoteMention_tenantId_fkey" FOREIGN KEY ("tenantId") REFERENCES "Tenant"("id") ON DELETE SET NULL ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "EquipmentType" ADD CONSTRAINT "EquipmentType_tenantId_fkey" FOREIGN KEY ("tenantId") REFERENCES "Tenant"("id") ON DELETE SET NULL ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "Manufacturer" ADD CONSTRAINT "Manufacturer_tenantId_fkey" FOREIGN KEY ("tenantId") REFERENCES "Tenant"("id") ON DELETE SET NULL ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "Equipment" ADD CONSTRAINT "Equipment_tenantId_fkey" FOREIGN KEY ("tenantId") REFERENCES "Tenant"("id") ON DELETE SET NULL ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "Locations" ADD CONSTRAINT "Locations_tenantId_fkey" FOREIGN KEY ("tenantId") REFERENCES "Tenant"("id") ON DELETE SET NULL ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "LocationSyncLog" ADD CONSTRAINT "LocationSyncLog_tenantId_fkey" FOREIGN KEY ("tenantId") REFERENCES "Tenant"("id") ON DELETE SET NULL ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "ChecklistItem" ADD CONSTRAINT "ChecklistItem_tenantId_fkey" FOREIGN KEY ("tenantId") REFERENCES "Tenant"("id") ON DELETE SET NULL ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "FormField" ADD CONSTRAINT "FormField_tenantId_fkey" FOREIGN KEY ("tenantId") REFERENCES "Tenant"("id") ON DELETE SET NULL ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "FormFieldValue" ADD CONSTRAINT "FormFieldValue_tenantId_fkey" FOREIGN KEY ("tenantId") REFERENCES "Tenant"("id") ON DELETE SET NULL ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "Media" ADD CONSTRAINT "Media_tenantId_fkey" FOREIGN KEY ("tenantId") REFERENCES "Tenant"("id") ON DELETE SET NULL ON UPDATE CASCADE;
