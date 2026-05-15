/*
  Warnings:

  - You are about to drop the column `phoneEmail` on the `IncidentReportPerson` table. All the data in the column will be lost.

*/
-- AlterTable
ALTER TABLE "IncidentReportPerson" DROP COLUMN "phoneEmail",
ADD COLUMN     "email" TEXT,
ADD COLUMN     "phone" TEXT;
