/*
  Warnings:

  - You are about to drop the column `isAssignee` on the `Notification` table. All the data in the column will be lost.
  - You are about to drop the column `isFollower` on the `Notification` table. All the data in the column will be lost.
  - You are about to drop the column `isReporter` on the `Notification` table. All the data in the column will be lost.

*/
-- DropIndex
DROP INDEX "Notification_recipientId_isAssignee_idx";

-- DropIndex
DROP INDEX "Notification_recipientId_isFollower_idx";

-- AlterTable
ALTER TABLE "Notification" DROP COLUMN "isAssignee",
DROP COLUMN "isFollower",
DROP COLUMN "isReporter";
