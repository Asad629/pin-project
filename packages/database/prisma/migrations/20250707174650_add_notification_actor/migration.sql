-- AlterTable
ALTER TABLE "Notification" ADD COLUMN     "actionByEmployeeId" TEXT;

-- CreateIndex
CREATE INDEX "Notification_actionByEmployeeId_idx" ON "Notification"("actionByEmployeeId");

-- AddForeignKey
ALTER TABLE "Notification" ADD CONSTRAINT "Notification_actionByEmployeeId_fkey" FOREIGN KEY ("actionByEmployeeId") REFERENCES "Employee"("id") ON DELETE SET NULL ON UPDATE CASCADE;
