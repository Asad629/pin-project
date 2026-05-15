/*
  Warnings:

  - A unique constraint covering the columns `[sbChannelUrl]` on the table `Incident` will be added. If there are existing duplicate values, this will fail.

*/
-- AlterTable
ALTER TABLE "Incident" ADD COLUMN     "sbChannelUrl" TEXT;

-- CreateIndex
CREATE UNIQUE INDEX "Incident_sbChannelUrl_key" ON "Incident"("sbChannelUrl");
