/*
  Warnings:

  - You are about to drop the column `images` on the `Equipment` table. All the data in the column will be lost.
  - You are about to drop the column `images` on the `Incident` table. All the data in the column will be lost.
  - You are about to drop the column `media` on the `Locations` table. All the data in the column will be lost.
  - You are about to drop the column `images` on the `Note` table. All the data in the column will be lost.
  - You are about to drop the column `images` on the `PinCompletion` table. All the data in the column will be lost.
  - Made the column `departmentId` on table `Incident` required. This step will fail if there are existing NULL values in that column.

*/
-- AlterTable
ALTER TABLE "Equipment" DROP COLUMN "images";

-- AlterTable
ALTER TABLE "Incident" DROP COLUMN "images",
ALTER COLUMN "departmentId" SET NOT NULL;

-- AlterTable
ALTER TABLE "Locations" DROP COLUMN "media";

-- AlterTable
ALTER TABLE "Note" DROP COLUMN "images";

-- AlterTable
ALTER TABLE "PinCompletion" DROP COLUMN "images";
