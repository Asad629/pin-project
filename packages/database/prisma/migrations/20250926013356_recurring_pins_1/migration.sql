-- CreateEnum
CREATE TYPE "RecurrenceFrequency" AS ENUM ('DAILY', 'WEEKLY', 'MONTHLY', 'YEARLY', 'CUSTOM');

-- AlterTable
ALTER TABLE "Incident" ADD COLUMN     "recurrenceId" TEXT;

-- CreateTable
CREATE TABLE "PinRecurrence" (
    "id" TEXT NOT NULL,
    "baseIncidentId" TEXT NOT NULL,
    "frequency" "RecurrenceFrequency" NOT NULL,
    "startDateTime" TIMESTAMP(3) NOT NULL,
    "endDateTime" TIMESTAMP(3),
    "nextOccurrence" TIMESTAMP(3) NOT NULL,
    "timezone" TEXT NOT NULL DEFAULT 'UTC',
    "templateData" JSONB NOT NULL,
    "createdAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "updatedAt" TIMESTAMP(3) NOT NULL,
    "active" BOOLEAN NOT NULL DEFAULT true,

    CONSTRAINT "PinRecurrence_pkey" PRIMARY KEY ("id")
);

-- CreateIndex
CREATE UNIQUE INDEX "PinRecurrence_baseIncidentId_key" ON "PinRecurrence"("baseIncidentId");

-- CreateIndex
CREATE INDEX "PinRecurrence_active_nextOccurrence_idx" ON "PinRecurrence"("active", "nextOccurrence");

-- CreateIndex
CREATE INDEX "PinRecurrence_frequency_active_idx" ON "PinRecurrence"("frequency", "active");

-- AddForeignKey
ALTER TABLE "Incident" ADD CONSTRAINT "Incident_recurrenceId_fkey" FOREIGN KEY ("recurrenceId") REFERENCES "PinRecurrence"("id") ON DELETE SET NULL ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "PinRecurrence" ADD CONSTRAINT "PinRecurrence_baseIncidentId_fkey" FOREIGN KEY ("baseIncidentId") REFERENCES "Incident"("id") ON DELETE CASCADE ON UPDATE CASCADE;
