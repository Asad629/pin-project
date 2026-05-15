/*
  Warnings:

  - You are about to drop the column `relProjectPinId` on the `RelProjectPinCategory` table. All the data in the column will be lost.
  - A unique constraint covering the columns `[pinId,categoryId]` on the table `RelProjectPinCategory` will be added. If there are existing duplicate values, this will fail.
  - Added the required column `projectId` to the `ProjectPinCategory` table without a default value. This is not possible if the table is not empty.
  - Added the required column `pinId` to the `RelProjectPinCategory` table without a default value. This is not possible if the table is not empty.

*/
-- DropForeignKey
ALTER TABLE "RelProjectPinCategory" DROP CONSTRAINT "RelProjectPinCategory_relProjectPinId_fkey";

-- DropIndex
DROP INDEX "RelProjectPinCategory_relProjectPinId_categoryId_key";

-- AlterTable
ALTER TABLE "ProjectPinCategory" ADD COLUMN     "projectId" TEXT NOT NULL;

-- AlterTable
ALTER TABLE "RelProjectPinCategory" DROP COLUMN "relProjectPinId",
ADD COLUMN     "pinId" TEXT NOT NULL;

-- CreateIndex
CREATE INDEX "ProjectPinCategory_projectId_idx" ON "ProjectPinCategory"("projectId");

-- CreateIndex
CREATE UNIQUE INDEX "RelProjectPinCategory_pinId_categoryId_key" ON "RelProjectPinCategory"("pinId", "categoryId");

-- AddForeignKey
ALTER TABLE "ProjectPinCategory" ADD CONSTRAINT "ProjectPinCategory_projectId_fkey" FOREIGN KEY ("projectId") REFERENCES "Project"("id") ON DELETE RESTRICT ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "RelProjectPinCategory" ADD CONSTRAINT "RelProjectPinCategory_pinId_fkey" FOREIGN KEY ("pinId") REFERENCES "Pin"("id") ON DELETE RESTRICT ON UPDATE CASCADE;
