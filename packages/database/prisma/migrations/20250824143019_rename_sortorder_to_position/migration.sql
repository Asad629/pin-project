/*
  Warnings:

  - You are about to drop the column `sortOrder` on the `ChecklistItem` table. All the data in the column will be lost.
  - Added the required column `position` to the `ChecklistItem` table without a default value. This is not possible if the table is not empty.

*/
-- DropIndex
DROP INDEX "ChecklistItem_incidentId_sortOrder_idx";

-- AlterTable
ALTER TABLE "ChecklistItem" DROP COLUMN "sortOrder",
ADD COLUMN     "position" INTEGER NOT NULL;

-- CreateIndex
CREATE INDEX "ChecklistItem_incidentId_position_idx" ON "ChecklistItem"("incidentId", "position");
