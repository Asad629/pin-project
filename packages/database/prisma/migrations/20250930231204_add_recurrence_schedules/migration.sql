-- CreateTable
CREATE TABLE "PinRecurrenceSchedule" (
    "id" TEXT NOT NULL,
    "recurrenceId" TEXT NOT NULL,
    "frequency" "RecurrenceFrequency" NOT NULL,
    "dayOfWeek" TEXT,
    "timeOfDay" TEXT NOT NULL,
    "nextOccurrence" TIMESTAMP(3) NOT NULL,
    "active" BOOLEAN NOT NULL DEFAULT true,
    "createdAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "updatedAt" TIMESTAMP(3) NOT NULL,

    CONSTRAINT "PinRecurrenceSchedule_pkey" PRIMARY KEY ("id")
);

-- CreateIndex
CREATE INDEX "PinRecurrenceSchedule_recurrenceId_idx" ON "PinRecurrenceSchedule"("recurrenceId");

-- CreateIndex
CREATE INDEX "PinRecurrenceSchedule_active_nextOccurrence_idx" ON "PinRecurrenceSchedule"("active", "nextOccurrence");

-- AddForeignKey
ALTER TABLE "PinRecurrenceSchedule" ADD CONSTRAINT "PinRecurrenceSchedule_recurrenceId_fkey" FOREIGN KEY ("recurrenceId") REFERENCES "PinRecurrence"("id") ON DELETE CASCADE ON UPDATE CASCADE;
