/*
  Warnings:

  - The values [PIN_REMINDER] on the enum `NotificationType` will be removed. If these variants are still used in the database, this will fail.
  - You are about to drop the column `lastReminderSent` on the `Incident` table. All the data in the column will be lost.
  - You are about to drop the column `reminder` on the `Incident` table. All the data in the column will be lost.
  - You are about to drop the `IncidentDailyReminder` table. If the table is not empty, all the data it contains will be lost.

*/
-- AlterEnum
BEGIN;
CREATE TYPE "NotificationType_new" AS ENUM ('PIN_ASSIGNED', 'PIN_UNASSIGNED', 'PIN_REASSIGNED_FOLLOWERS', 'PIN_RESOLVED', 'PIN_STATUS_CHANGED', 'NOTE_ADDED', 'PIN_OVERDUE', 'FOLLOWER_ADDED', 'NOTE_MENTIONED', 'RECURRING_PIN_CREATED');
ALTER TABLE "Notification" ALTER COLUMN "type" TYPE "NotificationType_new" USING ("type"::text::"NotificationType_new");
ALTER TYPE "NotificationType" RENAME TO "NotificationType_old";
ALTER TYPE "NotificationType_new" RENAME TO "NotificationType";
DROP TYPE "public"."NotificationType_old";
COMMIT;

-- DropForeignKey
ALTER TABLE "IncidentDailyReminder" DROP CONSTRAINT "IncidentDailyReminder_incidentId_fkey";

-- DropForeignKey
ALTER TABLE "IncidentDailyReminder" DROP CONSTRAINT "IncidentDailyReminder_sentById_fkey";

-- DropForeignKey
ALTER TABLE "IncidentDailyReminder" DROP CONSTRAINT "IncidentDailyReminder_tenantId_fkey";

-- AlterTable
ALTER TABLE "Incident" DROP COLUMN "lastReminderSent",
DROP COLUMN "reminder";

-- DropTable
DROP TABLE "IncidentDailyReminder";
