/*
  Warnings:

  - The primary key for the `_PinMedia` table will be changed. If it partially fails, the table could be left without primary key constraint.

*/
-- DropIndex
DROP INDEX "_PinMedia_B_index";

-- AlterTable
ALTER TABLE "Equipment" ADD COLUMN     "model" TEXT;

-- AlterTable
ALTER TABLE "_PinMedia" DROP CONSTRAINT "_PinMedia_AB_pkey",
ADD CONSTRAINT "_PinMedia_AB_pkey" PRIMARY KEY ("A", "B");

-- CreateIndex
CREATE INDEX "_PinMedia_B_index" ON "_PinMedia"("B");
