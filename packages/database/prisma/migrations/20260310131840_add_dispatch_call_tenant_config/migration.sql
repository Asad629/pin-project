-- AlterTable
ALTER TABLE "Tenant" ADD COLUMN     "dispatchPhoneNumber" TEXT,
ADD COLUMN     "showDispatchCallOption" BOOLEAN NOT NULL DEFAULT false;

-- RenameForeignKey
ALTER TABLE "PinRecurrence" RENAME CONSTRAINT "PinRecurrence_templateAssigneeId_fkey" TO "PinRecurrence_assigneeId_fkey";

-- RenameForeignKey
ALTER TABLE "PinRecurrence" RENAME CONSTRAINT "PinRecurrence_templateDepartmentId_fkey" TO "PinRecurrence_departmentId_fkey";

-- RenameForeignKey
ALTER TABLE "PinRecurrence" RENAME CONSTRAINT "PinRecurrence_templateLocationId_fkey" TO "PinRecurrence_locationId_fkey";

-- AddForeignKey
ALTER TABLE "PinRecurrence" ADD CONSTRAINT "PinRecurrence_reportedById_fkey" FOREIGN KEY ("reportedById") REFERENCES "Employee"("id") ON DELETE SET NULL ON UPDATE CASCADE;
