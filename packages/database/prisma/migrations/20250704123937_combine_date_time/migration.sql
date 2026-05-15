/*
  Warnings:

  - You are about to drop the column `dueDate` on the `Incident` table. All the data in the column will be lost.
  - You are about to drop the column `dueTime` on the `Incident` table. All the data in the column will be lost.

*/
-- AlterTable
ALTER TABLE "Incident" DROP COLUMN "dueDate",
DROP COLUMN "dueTime",
ADD COLUMN     "dueDateTime" TIMESTAMP(3);
