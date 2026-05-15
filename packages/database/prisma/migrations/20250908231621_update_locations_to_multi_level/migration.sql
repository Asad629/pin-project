/*
  Warnings:

  - You are about to drop the column `levelId` on the `Locations` table. All the data in the column will be lost.
  - You are about to drop the column `levelName` on the `Locations` table. All the data in the column will be lost.

*/
-- DropIndex
DROP INDEX "Locations_levelId_idx";

-- AlterTable
ALTER TABLE "Locations" DROP COLUMN "levelId",
DROP COLUMN "levelName",
ADD COLUMN     "levelIds" TEXT[];
