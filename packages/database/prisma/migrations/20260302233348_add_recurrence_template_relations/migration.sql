-- AlterTable: make templateDepartmentId nullable (was NOT NULL with default "")
ALTER TABLE "PinRecurrence" ALTER COLUMN "templateDepartmentId" DROP NOT NULL,
ALTER COLUMN "templateDepartmentId" DROP DEFAULT;

-- Data fix: convert empty string department IDs to NULL before adding FK constraint
UPDATE "PinRecurrence" SET "templateDepartmentId" = NULL WHERE "templateDepartmentId" = '';

-- AddForeignKey
ALTER TABLE "PinRecurrence" ADD CONSTRAINT "PinRecurrence_templateAssigneeId_fkey" FOREIGN KEY ("templateAssigneeId") REFERENCES "Employee"("id") ON DELETE SET NULL ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "PinRecurrence" ADD CONSTRAINT "PinRecurrence_templateDepartmentId_fkey" FOREIGN KEY ("templateDepartmentId") REFERENCES "Department"("id") ON DELETE SET NULL ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "PinRecurrence" ADD CONSTRAINT "PinRecurrence_templateLocationId_fkey" FOREIGN KEY ("templateLocationId") REFERENCES "Locations"("id") ON DELETE SET NULL ON UPDATE CASCADE;
