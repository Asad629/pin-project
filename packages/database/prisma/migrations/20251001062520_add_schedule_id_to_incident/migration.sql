-- AlterTable
ALTER TABLE "Incident" ADD COLUMN     "scheduleId" TEXT;

-- CreateIndex
CREATE INDEX "Incident_scheduleId_idx" ON "Incident"("scheduleId");

-- AddForeignKey
ALTER TABLE "Incident" ADD CONSTRAINT "Incident_scheduleId_fkey" FOREIGN KEY ("scheduleId") REFERENCES "PinRecurrenceSchedule"("id") ON DELETE SET NULL ON UPDATE CASCADE;
