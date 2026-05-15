-- AlterTable: rename template-prefixed columns to match Pin field names
ALTER TABLE "PinRecurrence" RENAME COLUMN "templateTitle" TO "title";
ALTER TABLE "PinRecurrence" RENAME COLUMN "templateDescription" TO "description";
ALTER TABLE "PinRecurrence" RENAME COLUMN "templateDepartmentId" TO "departmentId";
ALTER TABLE "PinRecurrence" RENAME COLUMN "templateAssigneeId" TO "assigneeId";
ALTER TABLE "PinRecurrence" RENAME COLUMN "templateReportedById" TO "reportedById";
ALTER TABLE "PinRecurrence" RENAME COLUMN "templateUrgent" TO "urgent";
ALTER TABLE "PinRecurrence" RENAME COLUMN "templateIsPrivate" TO "isPrivate";
ALTER TABLE "PinRecurrence" RENAME COLUMN "templateCoordinates" TO "coordinates";
ALTER TABLE "PinRecurrence" RENAME COLUMN "templateLevelId" TO "levelId";
ALTER TABLE "PinRecurrence" RENAME COLUMN "templateLocationId" TO "locationId";
ALTER TABLE "PinRecurrence" RENAME COLUMN "templateMappedinLocationId" TO "mappedinLocationId";
ALTER TABLE "PinRecurrence" RENAME COLUMN "templateEquipmentId" TO "equipmentId";
