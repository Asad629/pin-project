/*
  Warnings:

  - The values [NOTE_ADDED,NOTE_MENTIONED] on the enum `NotificationType` will be removed. If these variants are still used in the database, this will fail.
  - You are about to drop the column `incidentId` on the `Note` table. All the data in the column will be lost.
  - You are about to drop the column `isCompletionNote` on the `Note` table. All the data in the column will be lost.
  - You are about to drop the column `pinId` on the `Note` table. All the data in the column will be lost.
  - You are about to drop the column `timeSpentMinutes` on the `Note` table. All the data in the column will be lost.
  - You are about to drop the `NoteFlag` table. If the table is not empty, all the data it contains will be lost.
  - You are about to drop the `NoteView` table. If the table is not empty, all the data it contains will be lost.

*/
-- Clean up historical notification records that reference removed enum values
DELETE FROM "Notification" WHERE "type" IN ('NOTE_ADDED', 'NOTE_MENTIONED');

-- Clean up pin/incident notes from Note table before dropping columns
DELETE FROM "Note" WHERE "pinId" IS NOT NULL OR "incidentId" IS NOT NULL;

-- AlterEnum
BEGIN;
CREATE TYPE "NotificationType_new" AS ENUM ('PIN_ASSIGNED_TO_INDIVIDUAL', 'PIN_ASSIGNED_TO_DEPARTMENT', 'PIN_REASSIGNED_TO_INDIVIDUAL', 'PIN_REASSIGNED_TO_DEPARTMENT', 'PIN_REASSIGNED_FOR_FOLLOWERS', 'PIN_UNASSIGNED', 'PIN_RESOLVED', 'PIN_STATUS_CHANGED', 'PIN_OVERDUE', 'FOLLOWER_ADDED', 'RECURRING_PIN_CREATED', 'INCIDENT_CREATED', 'INCIDENT_STATUS_CHANGED', 'INCIDENT_CLEARED');
ALTER TABLE "Notification" ALTER COLUMN "type" TYPE "NotificationType_new" USING ("type"::text::"NotificationType_new");
ALTER TYPE "NotificationType" RENAME TO "NotificationType_old";
ALTER TYPE "NotificationType_new" RENAME TO "NotificationType";
DROP TYPE "public"."NotificationType_old";
COMMIT;

-- DropForeignKey
ALTER TABLE "Note" DROP CONSTRAINT "Note_incidentId_fkey";

-- DropForeignKey
ALTER TABLE "Note" DROP CONSTRAINT "Note_pinId_fkey";

-- DropForeignKey
ALTER TABLE "NoteFlag" DROP CONSTRAINT "NoteFlag_employeeId_fkey";

-- DropForeignKey
ALTER TABLE "NoteFlag" DROP CONSTRAINT "NoteFlag_noteId_fkey";

-- DropForeignKey
ALTER TABLE "NoteFlag" DROP CONSTRAINT "NoteFlag_tenantId_fkey";

-- DropForeignKey
ALTER TABLE "NoteView" DROP CONSTRAINT "NoteView_employeeId_fkey";

-- DropForeignKey
ALTER TABLE "NoteView" DROP CONSTRAINT "NoteView_noteId_fkey";

-- DropForeignKey
ALTER TABLE "NoteView" DROP CONSTRAINT "NoteView_tenantId_fkey";

-- DropIndex
DROP INDEX "Note_incidentId_idx";

-- DropIndex
DROP INDEX "Note_pinId_idx";

-- AlterTable
ALTER TABLE "Note" DROP COLUMN "incidentId",
DROP COLUMN "isCompletionNote",
DROP COLUMN "pinId",
DROP COLUMN "timeSpentMinutes";

-- DropTable
DROP TABLE "NoteFlag";

-- DropTable
DROP TABLE "NoteView";
