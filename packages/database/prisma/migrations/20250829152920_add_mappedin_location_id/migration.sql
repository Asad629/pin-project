/*
  Warnings:

  - A unique constraint covering the columns `[mappedinLocationId]` on the table `Locations` will be added. If there are existing duplicate values, this will fail.

*/
-- DropIndex
DROP INDEX "Locations_name_idx";

-- DropIndex
DROP INDEX "Locations_name_levelId_key";

-- AlterTable
ALTER TABLE "Locations" ADD COLUMN     "mappedinLocationId" TEXT;

-- CreateIndex
CREATE UNIQUE INDEX "Locations_mappedinLocationId_key" ON "Locations"("mappedinLocationId");

-- CreateIndex
CREATE INDEX "Locations_mappedinLocationId_idx" ON "Locations"("mappedinLocationId");
