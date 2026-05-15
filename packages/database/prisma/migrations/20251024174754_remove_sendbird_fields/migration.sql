/*
  Warnings:

  - You are about to drop the column `sendBirdUserId` on the `Employee` table. All the data in the column will be lost.
  - You are about to drop the column `sbChannelUrl` on the `Incident` table. All the data in the column will be lost.

*/
-- DropIndex
DROP INDEX "Employee_sendBirdUserId_key";

-- DropIndex
DROP INDEX "Incident_sbChannelUrl_key";

-- AlterTable
ALTER TABLE "Employee" DROP COLUMN "sendBirdUserId";

-- AlterTable
ALTER TABLE "Incident" DROP COLUMN "sbChannelUrl";
