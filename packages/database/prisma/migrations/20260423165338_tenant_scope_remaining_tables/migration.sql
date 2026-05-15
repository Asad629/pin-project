-- Add tenantId to the remaining tenant-less tables so the Prisma auto-scoping
-- extension enforces tenant isolation at query time.
--
-- Recipe per table (all independent, no cross-table ordering required):
--   1. ADD COLUMN "tenantId" TEXT  -- nullable so existing rows don't block
--   2. UPDATE child SET tenantId = parent.tenantId
--   3. DELETE any child rows with NULL tenantId (orphaned / unreachable parent)
--   4. ALTER COLUMN "tenantId" SET NOT NULL
--   5. CREATE INDEX on tenantId
--   6. ADD FK to "Tenant"(id) ON DELETE RESTRICT
--
-- Parent paths:
--   LocationEmergencyContact -> Locations.tenantId
--   UserDepartment           -> User.tenantId     (User and Department tenants verified identical)
--   UserAutoFollowLocation   -> User.tenantId     (User and Locations tenants verified identical)
--   Recurrence{Follower,Media,ChecklistItem,FormField} -> PinRecurrence.tenantId

-- ============================================================
-- LocationEmergencyContact
-- ============================================================

ALTER TABLE "LocationEmergencyContact" ADD COLUMN "tenantId" TEXT;

UPDATE "LocationEmergencyContact" c
SET "tenantId" = l."tenantId"
FROM "Locations" l
WHERE c."locationId" = l.id;

DELETE FROM "LocationEmergencyContact" WHERE "tenantId" IS NULL;

ALTER TABLE "LocationEmergencyContact" ALTER COLUMN "tenantId" SET NOT NULL;

CREATE INDEX "LocationEmergencyContact_tenantId_idx"
  ON "LocationEmergencyContact" ("tenantId");

ALTER TABLE "LocationEmergencyContact"
  ADD CONSTRAINT "LocationEmergencyContact_tenantId_fkey"
  FOREIGN KEY ("tenantId") REFERENCES "Tenant"(id)
  ON DELETE RESTRICT ON UPDATE CASCADE;

-- ============================================================
-- UserDepartment
-- ============================================================

ALTER TABLE "UserDepartment" ADD COLUMN "tenantId" TEXT;

UPDATE "UserDepartment" ud
SET "tenantId" = u."tenantId"
FROM "User" u
WHERE ud."userId" = u.id;

DELETE FROM "UserDepartment" WHERE "tenantId" IS NULL;

ALTER TABLE "UserDepartment" ALTER COLUMN "tenantId" SET NOT NULL;

CREATE INDEX "UserDepartment_tenantId_idx"
  ON "UserDepartment" ("tenantId");

ALTER TABLE "UserDepartment"
  ADD CONSTRAINT "UserDepartment_tenantId_fkey"
  FOREIGN KEY ("tenantId") REFERENCES "Tenant"(id)
  ON DELETE RESTRICT ON UPDATE CASCADE;

-- ============================================================
-- UserAutoFollowLocation
-- ============================================================

ALTER TABLE "UserAutoFollowLocation" ADD COLUMN "tenantId" TEXT;

UPDATE "UserAutoFollowLocation" a
SET "tenantId" = u."tenantId"
FROM "User" u
WHERE a."userId" = u.id;

DELETE FROM "UserAutoFollowLocation" WHERE "tenantId" IS NULL;

ALTER TABLE "UserAutoFollowLocation" ALTER COLUMN "tenantId" SET NOT NULL;

CREATE INDEX "UserAutoFollowLocation_tenantId_idx"
  ON "UserAutoFollowLocation" ("tenantId");

ALTER TABLE "UserAutoFollowLocation"
  ADD CONSTRAINT "UserAutoFollowLocation_tenantId_fkey"
  FOREIGN KEY ("tenantId") REFERENCES "Tenant"(id)
  ON DELETE RESTRICT ON UPDATE CASCADE;

-- ============================================================
-- RecurrenceFollower
-- ============================================================

ALTER TABLE "RecurrenceFollower" ADD COLUMN "tenantId" TEXT;

UPDATE "RecurrenceFollower" r
SET "tenantId" = p."tenantId"
FROM "PinRecurrence" p
WHERE r."recurrenceId" = p.id;

DELETE FROM "RecurrenceFollower" WHERE "tenantId" IS NULL;

ALTER TABLE "RecurrenceFollower" ALTER COLUMN "tenantId" SET NOT NULL;

CREATE INDEX "RecurrenceFollower_tenantId_idx"
  ON "RecurrenceFollower" ("tenantId");

ALTER TABLE "RecurrenceFollower"
  ADD CONSTRAINT "RecurrenceFollower_tenantId_fkey"
  FOREIGN KEY ("tenantId") REFERENCES "Tenant"(id)
  ON DELETE RESTRICT ON UPDATE CASCADE;

-- ============================================================
-- RecurrenceMedia
-- ============================================================

ALTER TABLE "RecurrenceMedia" ADD COLUMN "tenantId" TEXT;

UPDATE "RecurrenceMedia" r
SET "tenantId" = p."tenantId"
FROM "PinRecurrence" p
WHERE r."recurrenceId" = p.id;

DELETE FROM "RecurrenceMedia" WHERE "tenantId" IS NULL;

ALTER TABLE "RecurrenceMedia" ALTER COLUMN "tenantId" SET NOT NULL;

CREATE INDEX "RecurrenceMedia_tenantId_idx"
  ON "RecurrenceMedia" ("tenantId");

ALTER TABLE "RecurrenceMedia"
  ADD CONSTRAINT "RecurrenceMedia_tenantId_fkey"
  FOREIGN KEY ("tenantId") REFERENCES "Tenant"(id)
  ON DELETE RESTRICT ON UPDATE CASCADE;

-- ============================================================
-- RecurrenceChecklistItem
-- ============================================================

ALTER TABLE "RecurrenceChecklistItem" ADD COLUMN "tenantId" TEXT;

UPDATE "RecurrenceChecklistItem" r
SET "tenantId" = p."tenantId"
FROM "PinRecurrence" p
WHERE r."recurrenceId" = p.id;

DELETE FROM "RecurrenceChecklistItem" WHERE "tenantId" IS NULL;

ALTER TABLE "RecurrenceChecklistItem" ALTER COLUMN "tenantId" SET NOT NULL;

CREATE INDEX "RecurrenceChecklistItem_tenantId_idx"
  ON "RecurrenceChecklistItem" ("tenantId");

ALTER TABLE "RecurrenceChecklistItem"
  ADD CONSTRAINT "RecurrenceChecklistItem_tenantId_fkey"
  FOREIGN KEY ("tenantId") REFERENCES "Tenant"(id)
  ON DELETE RESTRICT ON UPDATE CASCADE;

-- ============================================================
-- RecurrenceFormField
-- ============================================================

ALTER TABLE "RecurrenceFormField" ADD COLUMN "tenantId" TEXT;

UPDATE "RecurrenceFormField" r
SET "tenantId" = p."tenantId"
FROM "PinRecurrence" p
WHERE r."recurrenceId" = p.id;

DELETE FROM "RecurrenceFormField" WHERE "tenantId" IS NULL;

ALTER TABLE "RecurrenceFormField" ALTER COLUMN "tenantId" SET NOT NULL;

CREATE INDEX "RecurrenceFormField_tenantId_idx"
  ON "RecurrenceFormField" ("tenantId");

ALTER TABLE "RecurrenceFormField"
  ADD CONSTRAINT "RecurrenceFormField_tenantId_fkey"
  FOREIGN KEY ("tenantId") REFERENCES "Tenant"(id)
  ON DELETE RESTRICT ON UPDATE CASCADE;
