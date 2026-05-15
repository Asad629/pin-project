/*
  Warnings:

  - You are about to drop the column `scheduleId` on the `Incident` table. All the data in the column will be lost.
  - You are about to drop the `PinRecurrenceSchedule` table. If the table is not empty, all the data it contains will be lost.

*/
-- DropForeignKey
ALTER TABLE "Incident" DROP CONSTRAINT "Incident_scheduleId_fkey";

-- DropForeignKey
ALTER TABLE "PinRecurrenceSchedule" DROP CONSTRAINT "PinRecurrenceSchedule_recurrenceId_fkey";

-- DropIndex
DROP INDEX "Incident_scheduleId_idx";

-- AlterTable
ALTER TABLE "Incident" DROP COLUMN "scheduleId";

-- AlterTable
ALTER TABLE "PinRecurrence" ADD COLUMN     "dayOfWeek" TEXT,
ADD COLUMN     "timeOfDay" TEXT NOT NULL DEFAULT '09:00';

-- DropTable
DROP TABLE "PinRecurrenceSchedule";
