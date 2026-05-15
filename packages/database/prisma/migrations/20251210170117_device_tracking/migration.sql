/*
  Warnings:

  - You are about to drop the column `appVersion` on the `Employee` table. All the data in the column will be lost.
  - You are about to drop the column `notificationIds` on the `Employee` table. All the data in the column will be lost.

*/
-- AlterTable
ALTER TABLE "Employee" DROP COLUMN "appVersion",
DROP COLUMN "notificationIds";

-- CreateTable
CREATE TABLE "UserDevice" (
    "id" TEXT NOT NULL,
    "employeeId" TEXT NOT NULL,
    "platform" TEXT NOT NULL,
    "osVersion" TEXT NOT NULL,
    "appVersion" TEXT NOT NULL,
    "deviceModel" TEXT,
    "pushToken" TEXT,
    "lastAccessedAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "createdAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "updatedAt" TIMESTAMP(3) NOT NULL,

    CONSTRAINT "UserDevice_pkey" PRIMARY KEY ("id")
);

-- CreateIndex
CREATE UNIQUE INDEX "UserDevice_pushToken_key" ON "UserDevice"("pushToken");

-- CreateIndex
CREATE INDEX "UserDevice_employeeId_idx" ON "UserDevice"("employeeId");

-- CreateIndex
CREATE INDEX "UserDevice_platform_idx" ON "UserDevice"("platform");

-- CreateIndex
CREATE INDEX "UserDevice_lastAccessedAt_idx" ON "UserDevice"("lastAccessedAt");

-- CreateIndex
CREATE UNIQUE INDEX "UserDevice_employeeId_pushToken_key" ON "UserDevice"("employeeId", "pushToken");

-- AddForeignKey
ALTER TABLE "UserDevice" ADD CONSTRAINT "UserDevice_employeeId_fkey" FOREIGN KEY ("employeeId") REFERENCES "Employee"("id") ON DELETE CASCADE ON UPDATE CASCADE;
