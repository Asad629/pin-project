-- Rename Incident table to Pin
ALTER TABLE "Incident" RENAME TO "Pin";

-- Rename IncidentStatus enum to PinStatus
ALTER TYPE "IncidentStatus" RENAME TO "PinStatus";

-- Rename the implicit many-to-many relation table for followers
ALTER TABLE "_IncidentFollowers" RENAME TO "_PinFollowers";

-- Rename foreign key columns in related tables
ALTER TABLE "Note" RENAME COLUMN "incidentId" TO "pinId";
ALTER TABLE "ChecklistItem" RENAME COLUMN "incidentId" TO "pinId";
ALTER TABLE "FormField" RENAME COLUMN "incidentId" TO "pinId";
ALTER TABLE "PinLog" RENAME COLUMN "incidentId" TO "pinId";
ALTER TABLE "Notification" RENAME COLUMN "incidentId" TO "pinId";
ALTER TABLE "PinCompletion" RENAME COLUMN "incidentId" TO "pinId";
ALTER TABLE "PinRecurrence" RENAME COLUMN "baseIncidentId" TO "basePinId";
