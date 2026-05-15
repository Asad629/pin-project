-- AlterTable
ALTER TABLE "Role" ADD COLUMN     "notifyDepartmentPins" BOOLEAN NOT NULL DEFAULT false;

-- CreateTable
CREATE TABLE "UserAutoFollowLocation" (
    "id" TEXT NOT NULL,
    "userId" TEXT NOT NULL,
    "locationId" TEXT NOT NULL,
    "createdAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,

    CONSTRAINT "UserAutoFollowLocation_pkey" PRIMARY KEY ("id")
);

-- CreateIndex
CREATE INDEX "UserAutoFollowLocation_userId_idx" ON "UserAutoFollowLocation"("userId");

-- CreateIndex
CREATE INDEX "UserAutoFollowLocation_locationId_idx" ON "UserAutoFollowLocation"("locationId");

-- CreateIndex
CREATE UNIQUE INDEX "UserAutoFollowLocation_userId_locationId_key" ON "UserAutoFollowLocation"("userId", "locationId");

-- AddForeignKey
ALTER TABLE "UserAutoFollowLocation" ADD CONSTRAINT "UserAutoFollowLocation_userId_fkey" FOREIGN KEY ("userId") REFERENCES "User"("id") ON DELETE CASCADE ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "UserAutoFollowLocation" ADD CONSTRAINT "UserAutoFollowLocation_locationId_fkey" FOREIGN KEY ("locationId") REFERENCES "Locations"("id") ON DELETE CASCADE ON UPDATE CASCADE;

-- DataMigration: Backfill UserAutoFollowLocation from existing tag-department matches.
-- For each user with role.scope = 'ALL' in a department, auto-follow all locations
-- whose tags (case-insensitive) match that department name. Tenant-scoped to prevent
-- cross-tenant matches. Preserves existing behavior.
INSERT INTO "UserAutoFollowLocation" ("id", "userId", "locationId", "createdAt")
SELECT gen_random_uuid(), ud."userId", l."id", NOW()
FROM "UserDepartment" ud
JOIN "User" u ON u."id" = ud."userId" AND u."deletedAt" IS NULL
JOIN "Role" r ON r."id" = u."roleId" AND r."scope" = 'ALL'
JOIN "Department" d ON d."id" = ud."departmentId" AND d."tenantId" = u."tenantId"
JOIN "Locations" l ON l."deletedAt" IS NULL
  AND (l."tenantId" IS NULL OR l."tenantId" = u."tenantId")
WHERE EXISTS (
  SELECT 1 FROM unnest(l."tags") AS tag
  WHERE LOWER(tag) = LOWER(d."name")
)
AND NOT (r."isLocked" = true AND r."name" = 'System')
ON CONFLICT DO NOTHING;

-- DataMigration: Set notifyDepartmentPins on existing ALL-scope roles (except System).
-- Preserves the current behavior where ALL-scope users received department-level notifications.
UPDATE "Role"
SET "notifyDepartmentPins" = true
WHERE "scope" = 'ALL'
AND NOT ("isLocked" = true AND "name" = 'System');
