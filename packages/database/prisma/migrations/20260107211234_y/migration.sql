-- AlterTable
ALTER TABLE "Pin" RENAME CONSTRAINT "Incident_pkey" TO "Pin_pkey";

-- AlterTable
ALTER TABLE "_PinFollowers" RENAME CONSTRAINT "_IncidentFollowers_AB_pkey" TO "_PinFollowers_AB_pkey";

-- Rename _IncidentMedia to _PinMedia (preserve data)
ALTER TABLE "_IncidentMedia" DROP CONSTRAINT "_IncidentMedia_A_fkey";
ALTER TABLE "_IncidentMedia" DROP CONSTRAINT "_IncidentMedia_B_fkey";
ALTER TABLE "_IncidentMedia" RENAME TO "_PinMedia";
ALTER TABLE "_PinMedia" RENAME CONSTRAINT "_IncidentMedia_AB_pkey" TO "_PinMedia_AB_pkey";
ALTER INDEX "_IncidentMedia_B_index" RENAME TO "_PinMedia_B_index";

-- RenameForeignKey
ALTER TABLE "ChecklistItem" RENAME CONSTRAINT "ChecklistItem_incidentId_fkey" TO "ChecklistItem_pinId_fkey";

-- RenameForeignKey
ALTER TABLE "FormField" RENAME CONSTRAINT "FormField_incidentId_fkey" TO "FormField_pinId_fkey";

-- RenameForeignKey
ALTER TABLE "Note" RENAME CONSTRAINT "Note_incidentId_fkey" TO "Note_pinId_fkey";

-- RenameForeignKey
ALTER TABLE "Notification" RENAME CONSTRAINT "Notification_incidentId_fkey" TO "Notification_pinId_fkey";

-- RenameForeignKey
ALTER TABLE "Pin" RENAME CONSTRAINT "Incident_assigneeId_fkey" TO "Pin_assigneeId_fkey";

-- RenameForeignKey
ALTER TABLE "Pin" RENAME CONSTRAINT "Incident_departmentId_fkey" TO "Pin_departmentId_fkey";

-- RenameForeignKey
ALTER TABLE "Pin" RENAME CONSTRAINT "Incident_equipmentId_fkey" TO "Pin_equipmentId_fkey";

-- RenameForeignKey
ALTER TABLE "Pin" RENAME CONSTRAINT "Incident_locationId_fkey" TO "Pin_locationId_fkey";

-- RenameForeignKey
ALTER TABLE "Pin" RENAME CONSTRAINT "Incident_recurrenceId_fkey" TO "Pin_recurrenceId_fkey";

-- RenameForeignKey
ALTER TABLE "Pin" RENAME CONSTRAINT "Incident_reportedById_fkey" TO "Pin_reportedById_fkey";

-- RenameForeignKey
ALTER TABLE "Pin" RENAME CONSTRAINT "Incident_tenantId_fkey" TO "Pin_tenantId_fkey";

-- RenameForeignKey
ALTER TABLE "PinCompletion" RENAME CONSTRAINT "PinCompletion_incidentId_fkey" TO "PinCompletion_pinId_fkey";

-- RenameForeignKey
ALTER TABLE "PinLog" RENAME CONSTRAINT "PinLog_incidentId_fkey" TO "PinLog_pinId_fkey";

-- RenameForeignKey
ALTER TABLE "PinRecurrence" RENAME CONSTRAINT "PinRecurrence_baseIncidentId_fkey" TO "PinRecurrence_basePinId_fkey";

-- Swap columns to match Prisma's alphabetical ordering (Media < Pin)
ALTER TABLE "_PinMedia" RENAME COLUMN "A" TO "A_old";
ALTER TABLE "_PinMedia" RENAME COLUMN "B" TO "A";
ALTER TABLE "_PinMedia" RENAME COLUMN "A_old" TO "B";

-- AddForeignKey (A=Media, B=Pin to match Prisma's alphabetical convention)
ALTER TABLE "_PinMedia" ADD CONSTRAINT "_PinMedia_A_fkey" FOREIGN KEY ("A") REFERENCES "Media"("id") ON DELETE CASCADE ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "_PinMedia" ADD CONSTRAINT "_PinMedia_B_fkey" FOREIGN KEY ("B") REFERENCES "Pin"("id") ON DELETE CASCADE ON UPDATE CASCADE;

-- RenameIndex
ALTER INDEX "ChecklistItem_incidentId_position_idx" RENAME TO "ChecklistItem_pinId_position_idx";

-- RenameIndex
ALTER INDEX "FormField_incidentId_position_idx" RENAME TO "FormField_pinId_position_idx";

-- RenameIndex
ALTER INDEX "Note_incidentId_idx" RENAME TO "Note_pinId_idx";

-- RenameIndex
ALTER INDEX "Notification_incidentId_idx" RENAME TO "Notification_pinId_idx";

-- RenameIndex
ALTER INDEX "Incident_assigneeId_idx" RENAME TO "Pin_assigneeId_idx";

-- RenameIndex
ALTER INDEX "Incident_deletedAt_idx" RENAME TO "Pin_deletedAt_idx";

-- RenameIndex
ALTER INDEX "Incident_departmentId_idx" RENAME TO "Pin_departmentId_idx";

-- RenameIndex
ALTER INDEX "Incident_equipmentId_idx" RENAME TO "Pin_equipmentId_idx";

-- RenameIndex
ALTER INDEX "Incident_locationId_idx" RENAME TO "Pin_locationId_idx";

-- RenameIndex
ALTER INDEX "Incident_tenantId_idx" RENAME TO "Pin_tenantId_idx";

-- RenameIndex
ALTER INDEX "PinCompletion_incidentId_key" RENAME TO "PinCompletion_pinId_key";

-- RenameIndex
ALTER INDEX "PinLog_incidentId_createdAt_idx" RENAME TO "PinLog_pinId_createdAt_idx";

-- RenameIndex
ALTER INDEX "PinRecurrence_baseIncidentId_key" RENAME TO "PinRecurrence_basePinId_key";

-- RenameIndex
ALTER INDEX "_IncidentFollowers_B_index" RENAME TO "_PinFollowers_B_index";
