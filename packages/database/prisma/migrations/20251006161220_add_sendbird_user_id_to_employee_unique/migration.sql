/*
  Warnings:

  - A unique constraint covering the columns `[sendBirdUserId]` on the table `Employee` will be added. If there are existing duplicate values, this will fail.

*/
-- AlterTable
ALTER TABLE "Employee" ADD COLUMN     "sendBirdUserId" TEXT;

-- CreateIndex
CREATE UNIQUE INDEX "Employee_sendBirdUserId_key" ON "Employee"("sendBirdUserId");
