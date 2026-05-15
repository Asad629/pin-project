/*
  Warnings:

  - You are about to drop the `TaskLogs` table. If the table is not empty, all the data it contains will be lost.

*/
-- CreateEnum
CREATE TYPE "PinLogAction" AS ENUM ('CREATED', 'ASSIGNED', 'REASSIGNED', 'UNASSIGNED', 'STATUS_CHANGED', 'EDITED', 'DEPARTMENT_UPDATED', 'FOLLOWERS_ADDED', 'FOLLOWERS_REMOVED', 'STARTED_FOLLOWING', 'STOPPED_FOLLOWING', 'DUE_DATE_UPDATED', 'LOCATION_UPDATED', 'EQUIPMENT_LINKED', 'EQUIPMENT_REMOVED', 'CHECKLIST_ITEM_ADDED', 'CHECKLIST_ITEM_UPDATED', 'CHECKLIST_ITEM_REMOVED', 'URGENT_ENABLED', 'URGENT_DISABLED', 'INSTANCE_CANCELLED', 'SERIES_ENDED');

-- DropTable
DROP TABLE "TaskLogs";

-- CreateTable
CREATE TABLE "PinLog" (
    "id" TEXT NOT NULL,
    "createdAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "incidentId" TEXT NOT NULL,
    "performedById" TEXT,
    "isSystemAction" BOOLEAN NOT NULL DEFAULT false,
    "action" "PinLogAction" NOT NULL,
    "assigneeIdAtTime" TEXT,
    "oldStatus" "IncidentStatus",
    "newStatus" "IncidentStatus",
    "oldAssigneeId" TEXT,
    "newAssigneeId" TEXT,
    "oldDepartmentId" TEXT,
    "newDepartmentId" TEXT,
    "oldTitle" TEXT,
    "newTitle" TEXT,
    "oldDescription" TEXT,
    "newDescription" TEXT,
    "oldDueDateTime" TIMESTAMP(3),
    "newDueDateTime" TIMESTAMP(3),
    "oldLocationId" TEXT,
    "newLocationId" TEXT,
    "oldEquipmentId" TEXT,
    "newEquipmentId" TEXT,
    "checklistItemId" TEXT,
    "checklistItemText" TEXT,
    "checklistItemDone" BOOLEAN,
    "metadata" JSONB,

    CONSTRAINT "PinLog_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "PinLogFollower" (
    "id" TEXT NOT NULL,
    "pinLogId" TEXT NOT NULL,
    "employeeId" TEXT NOT NULL,

    CONSTRAINT "PinLogFollower_pkey" PRIMARY KEY ("id")
);

-- CreateIndex
CREATE INDEX "PinLog_incidentId_createdAt_idx" ON "PinLog"("incidentId", "createdAt");

-- CreateIndex
CREATE INDEX "PinLog_performedById_idx" ON "PinLog"("performedById");

-- CreateIndex
CREATE INDEX "PinLog_action_idx" ON "PinLog"("action");

-- CreateIndex
CREATE INDEX "PinLog_createdAt_idx" ON "PinLog"("createdAt");

-- CreateIndex
CREATE INDEX "PinLog_isSystemAction_idx" ON "PinLog"("isSystemAction");

-- CreateIndex
CREATE INDEX "PinLog_oldStatus_newStatus_idx" ON "PinLog"("oldStatus", "newStatus");

-- CreateIndex
CREATE INDEX "PinLog_oldAssigneeId_idx" ON "PinLog"("oldAssigneeId");

-- CreateIndex
CREATE INDEX "PinLog_newAssigneeId_idx" ON "PinLog"("newAssigneeId");

-- CreateIndex
CREATE INDEX "PinLog_assigneeIdAtTime_idx" ON "PinLog"("assigneeIdAtTime");

-- CreateIndex
CREATE INDEX "PinLogFollower_pinLogId_idx" ON "PinLogFollower"("pinLogId");

-- CreateIndex
CREATE INDEX "PinLogFollower_employeeId_idx" ON "PinLogFollower"("employeeId");

-- CreateIndex
CREATE UNIQUE INDEX "PinLogFollower_pinLogId_employeeId_key" ON "PinLogFollower"("pinLogId", "employeeId");

-- AddForeignKey
ALTER TABLE "PinLog" ADD CONSTRAINT "PinLog_incidentId_fkey" FOREIGN KEY ("incidentId") REFERENCES "Incident"("id") ON DELETE CASCADE ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "PinLog" ADD CONSTRAINT "PinLog_performedById_fkey" FOREIGN KEY ("performedById") REFERENCES "Employee"("id") ON DELETE CASCADE ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "PinLog" ADD CONSTRAINT "PinLog_assigneeIdAtTime_fkey" FOREIGN KEY ("assigneeIdAtTime") REFERENCES "Employee"("id") ON DELETE SET NULL ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "PinLog" ADD CONSTRAINT "PinLog_oldAssigneeId_fkey" FOREIGN KEY ("oldAssigneeId") REFERENCES "Employee"("id") ON DELETE SET NULL ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "PinLog" ADD CONSTRAINT "PinLog_newAssigneeId_fkey" FOREIGN KEY ("newAssigneeId") REFERENCES "Employee"("id") ON DELETE SET NULL ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "PinLog" ADD CONSTRAINT "PinLog_oldDepartmentId_fkey" FOREIGN KEY ("oldDepartmentId") REFERENCES "Department"("id") ON DELETE SET NULL ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "PinLog" ADD CONSTRAINT "PinLog_newDepartmentId_fkey" FOREIGN KEY ("newDepartmentId") REFERENCES "Department"("id") ON DELETE SET NULL ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "PinLog" ADD CONSTRAINT "PinLog_oldLocationId_fkey" FOREIGN KEY ("oldLocationId") REFERENCES "Locations"("id") ON DELETE SET NULL ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "PinLog" ADD CONSTRAINT "PinLog_newLocationId_fkey" FOREIGN KEY ("newLocationId") REFERENCES "Locations"("id") ON DELETE SET NULL ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "PinLog" ADD CONSTRAINT "PinLog_oldEquipmentId_fkey" FOREIGN KEY ("oldEquipmentId") REFERENCES "Equipment"("id") ON DELETE SET NULL ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "PinLog" ADD CONSTRAINT "PinLog_newEquipmentId_fkey" FOREIGN KEY ("newEquipmentId") REFERENCES "Equipment"("id") ON DELETE SET NULL ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "PinLogFollower" ADD CONSTRAINT "PinLogFollower_pinLogId_fkey" FOREIGN KEY ("pinLogId") REFERENCES "PinLog"("id") ON DELETE CASCADE ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "PinLogFollower" ADD CONSTRAINT "PinLogFollower_employeeId_fkey" FOREIGN KEY ("employeeId") REFERENCES "Employee"("id") ON DELETE CASCADE ON UPDATE CASCADE;
