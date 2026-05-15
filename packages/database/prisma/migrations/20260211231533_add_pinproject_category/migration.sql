/*
  Warnings:

  - You are about to drop the column `categoryId` on the `Project` table. All the data in the column will be lost.

*/
-- DropForeignKey
ALTER TABLE "Project" DROP CONSTRAINT "Project_categoryId_fkey";

-- DropIndex
DROP INDEX "Project_categoryId_idx";

-- AlterTable
ALTER TABLE "Project" DROP COLUMN "categoryId";

-- AlterTable
ALTER TABLE "RelProjectPin" ADD COLUMN     "categoryId" TEXT;

-- CreateIndex
CREATE INDEX "RelProjectPin_categoryId_idx" ON "RelProjectPin"("categoryId");

-- AddForeignKey
ALTER TABLE "RelProjectPin" ADD CONSTRAINT "RelProjectPin_categoryId_fkey" FOREIGN KEY ("categoryId") REFERENCES "ProjectCategory"("id") ON DELETE SET NULL ON UPDATE CASCADE;
