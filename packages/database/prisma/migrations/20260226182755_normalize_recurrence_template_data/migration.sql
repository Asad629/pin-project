/*
  Warnings:

  - The values [CUSTOM] on the enum `RecurrenceFrequency` will be removed. If these variants are still used in the database, this will fail.

*/
-- AlterEnum
BEGIN;
CREATE TYPE "RecurrenceFrequency_new" AS ENUM ('HOURLY', 'DAILY', 'WEEKLY', 'MONTHLY', 'QUARTERLY', 'SEMI_ANNUAL', 'YEARLY');
ALTER TABLE "PinRecurrence" ALTER COLUMN "frequency" TYPE "RecurrenceFrequency_new" USING ("frequency"::text::"RecurrenceFrequency_new");
ALTER TYPE "RecurrenceFrequency" RENAME TO "RecurrenceFrequency_old";
ALTER TYPE "RecurrenceFrequency_new" RENAME TO "RecurrenceFrequency";
DROP TYPE "public"."RecurrenceFrequency_old";
COMMIT;

-- AlterTable
ALTER TABLE "PinRecurrence" ADD COLUMN     "createOnFirstOfMonth" BOOLEAN NOT NULL DEFAULT false,
ADD COLUMN     "daysBeforeDue" INTEGER NOT NULL DEFAULT 0,
ADD COLUMN     "firstDueDate" TEXT,
ADD COLUMN     "hourlyEndTime" TEXT,
ADD COLUMN     "hourlyStartTime" TEXT,
ADD COLUMN     "pinGroupId" TEXT;

-- CreateTable
CREATE TABLE "RecurrenceFollower" (
    "id" TEXT NOT NULL,
    "recurrenceId" TEXT NOT NULL,
    "employeeId" TEXT NOT NULL,
    "excluded" BOOLEAN NOT NULL DEFAULT false,

    CONSTRAINT "RecurrenceFollower_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "RecurrenceMedia" (
    "id" TEXT NOT NULL,
    "recurrenceId" TEXT NOT NULL,
    "mediaId" TEXT NOT NULL,

    CONSTRAINT "RecurrenceMedia_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "RecurrenceChecklistItem" (
    "id" TEXT NOT NULL,
    "recurrenceId" TEXT NOT NULL,
    "text" TEXT NOT NULL,
    "position" INTEGER NOT NULL,

    CONSTRAINT "RecurrenceChecklistItem_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "RecurrenceFormField" (
    "id" TEXT NOT NULL,
    "recurrenceId" TEXT NOT NULL,
    "name" TEXT NOT NULL,
    "position" INTEGER NOT NULL,
    "required" BOOLEAN NOT NULL DEFAULT false,

    CONSTRAINT "RecurrenceFormField_pkey" PRIMARY KEY ("id")
);

-- CreateIndex
CREATE INDEX "RecurrenceFollower_recurrenceId_idx" ON "RecurrenceFollower"("recurrenceId");

-- CreateIndex
CREATE INDEX "RecurrenceFollower_employeeId_idx" ON "RecurrenceFollower"("employeeId");

-- CreateIndex
CREATE UNIQUE INDEX "RecurrenceFollower_recurrenceId_employeeId_key" ON "RecurrenceFollower"("recurrenceId", "employeeId");

-- CreateIndex
CREATE INDEX "RecurrenceMedia_recurrenceId_idx" ON "RecurrenceMedia"("recurrenceId");

-- CreateIndex
CREATE UNIQUE INDEX "RecurrenceMedia_recurrenceId_mediaId_key" ON "RecurrenceMedia"("recurrenceId", "mediaId");

-- CreateIndex
CREATE INDEX "RecurrenceChecklistItem_recurrenceId_idx" ON "RecurrenceChecklistItem"("recurrenceId");

-- CreateIndex
CREATE INDEX "RecurrenceFormField_recurrenceId_idx" ON "RecurrenceFormField"("recurrenceId");

-- CreateIndex
CREATE INDEX "PinRecurrence_pinGroupId_idx" ON "PinRecurrence"("pinGroupId");

-- AddForeignKey
ALTER TABLE "PinRecurrence" ADD CONSTRAINT "PinRecurrence_pinGroupId_fkey" FOREIGN KEY ("pinGroupId") REFERENCES "PinGroup"("id") ON DELETE SET NULL ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "RecurrenceFollower" ADD CONSTRAINT "RecurrenceFollower_recurrenceId_fkey" FOREIGN KEY ("recurrenceId") REFERENCES "PinRecurrence"("id") ON DELETE CASCADE ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "RecurrenceFollower" ADD CONSTRAINT "RecurrenceFollower_employeeId_fkey" FOREIGN KEY ("employeeId") REFERENCES "Employee"("id") ON DELETE CASCADE ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "RecurrenceMedia" ADD CONSTRAINT "RecurrenceMedia_recurrenceId_fkey" FOREIGN KEY ("recurrenceId") REFERENCES "PinRecurrence"("id") ON DELETE CASCADE ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "RecurrenceChecklistItem" ADD CONSTRAINT "RecurrenceChecklistItem_recurrenceId_fkey" FOREIGN KEY ("recurrenceId") REFERENCES "PinRecurrence"("id") ON DELETE CASCADE ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "RecurrenceFormField" ADD CONSTRAINT "RecurrenceFormField_recurrenceId_fkey" FOREIGN KEY ("recurrenceId") REFERENCES "PinRecurrence"("id") ON DELETE CASCADE ON UPDATE CASCADE;
