/*
  Warnings:

  - You are about to drop the column `active` on the `PlatformAdmin` table. All the data in the column will be lost.

*/
-- CreateEnum
CREATE TYPE "PlatformAdminRole" AS ENUM ('ADMIN', 'READ');

-- AlterTable
ALTER TABLE "PlatformAdmin" DROP COLUMN "active",
ADD COLUMN     "role" "PlatformAdminRole" NOT NULL DEFAULT 'READ';

-- CreateTable
CREATE TABLE "AdminAuditLog" (
    "id" TEXT NOT NULL,
    "platformAdminId" TEXT NOT NULL,
    "action" TEXT NOT NULL,
    "resource" TEXT NOT NULL,
    "resourceId" TEXT,
    "metadata" JSONB,
    "ipAddress" TEXT,
    "createdAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,

    CONSTRAINT "AdminAuditLog_pkey" PRIMARY KEY ("id")
);

-- CreateIndex
CREATE INDEX "AdminAuditLog_platformAdminId_idx" ON "AdminAuditLog"("platformAdminId");

-- CreateIndex
CREATE INDEX "AdminAuditLog_createdAt_idx" ON "AdminAuditLog"("createdAt");

-- AddForeignKey
ALTER TABLE "AdminAuditLog" ADD CONSTRAINT "AdminAuditLog_platformAdminId_fkey" FOREIGN KEY ("platformAdminId") REFERENCES "PlatformAdmin"("id") ON DELETE CASCADE ON UPDATE CASCADE;
