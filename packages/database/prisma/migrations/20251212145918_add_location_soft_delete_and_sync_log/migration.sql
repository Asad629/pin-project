-- AlterTable
ALTER TABLE "Locations" ADD COLUMN     "deletedAt" TIMESTAMP(3);

-- CreateTable
CREATE TABLE "LocationSyncLog" (
    "id" TEXT NOT NULL,
    "syncedAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "status" TEXT NOT NULL,
    "created" INTEGER NOT NULL DEFAULT 0,
    "updated" INTEGER NOT NULL DEFAULT 0,
    "softDeleted" INTEGER NOT NULL DEFAULT 0,
    "restored" INTEGER NOT NULL DEFAULT 0,
    "skipped" INTEGER NOT NULL DEFAULT 0,
    "errors" INTEGER NOT NULL DEFAULT 0,
    "apiLocationCount" INTEGER,
    "dbLocationCount" INTEGER,
    "safetyBlockReason" TEXT,
    "createdLocations" TEXT[],
    "updatedLocations" TEXT[],
    "deletedLocations" TEXT[],
    "restoredLocations" TEXT[],
    "errorMessage" TEXT,

    CONSTRAINT "LocationSyncLog_pkey" PRIMARY KEY ("id")
);

-- CreateIndex
CREATE INDEX "LocationSyncLog_syncedAt_idx" ON "LocationSyncLog"("syncedAt");

-- CreateIndex
CREATE INDEX "LocationSyncLog_status_idx" ON "LocationSyncLog"("status");

-- CreateIndex
CREATE INDEX "Locations_deletedAt_idx" ON "Locations"("deletedAt");
