/*
  Warnings:

  - Made the column `mappedinLocationId` on table `Locations` required. This step will fail if there are existing NULL values in that column.

*/
-- AlterTable
ALTER TABLE "Locations" ALTER COLUMN "mappedinLocationId" SET NOT NULL;
