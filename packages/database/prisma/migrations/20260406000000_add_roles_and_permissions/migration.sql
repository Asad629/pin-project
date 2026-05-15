-- ============================================================================
-- Migration: Add Role table, migrate users from enum + flags to Role FK
-- ============================================================================

-- ============================================================================
-- STEP 1: Drop old Role enum, create RoleScope enum, create Role table
-- ============================================================================
-- Must drop old Role enum first since we're creating a table named "Role"
-- Save the column data before dropping
ALTER TABLE "User" ADD COLUMN "_old_role" TEXT;
UPDATE "User" SET "_old_role" = role::TEXT;
ALTER TABLE "User" DROP COLUMN "role";
DROP TYPE "Role";

CREATE TYPE "RoleScope" AS ENUM ('TEAMS', 'ALL');

CREATE TABLE "Role" (
    "id" TEXT NOT NULL,
    "tenantId" TEXT NOT NULL,
    "name" TEXT NOT NULL,
    "description" TEXT,
    "permissions" JSONB NOT NULL DEFAULT '[]',
    "scope" "RoleScope" NOT NULL DEFAULT 'TEAMS',
    "isLocked" BOOLEAN NOT NULL DEFAULT false,
    "createdAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "updatedAt" TIMESTAMP(3) NOT NULL,
    CONSTRAINT "Role_pkey" PRIMARY KEY ("id")
);

CREATE UNIQUE INDEX "Role_tenantId_name_key" ON "Role"("tenantId", "name");
CREATE INDEX "Role_tenantId_idx" ON "Role"("tenantId");

ALTER TABLE "Role" ADD CONSTRAINT "Role_tenantId_fkey"
    FOREIGN KEY ("tenantId") REFERENCES "Tenant"("id") ON DELETE RESTRICT ON UPDATE CASCADE;

-- ============================================================================
-- STEP 2: Seed 6 default roles per existing tenant
-- ============================================================================
INSERT INTO "Role" ("id", "tenantId", "name", "description", "permissions", "scope", "isLocked", "updatedAt")
SELECT
    gen_random_uuid(),
    t.id,
    'Admin',
    'Full access to everything. Cannot be modified.',
    '["pins.read","pins.write","pins.reassign","pins.delete","equipment.read","equipment.write","equipment.delete","inventory.read","inventory.write","inventory.delete","incidents.read","incidents.write","incidents.delete","users.read","users.write","departments.read","departments.write","locations.read","locations.write","chat.admin","settings.write","analytics.read"]'::jsonb,
    'ALL',
    true,
    NOW()
FROM "Tenant" t;

INSERT INTO "Role" ("id", "tenantId", "name", "description", "permissions", "scope", "isLocked", "updatedAt")
SELECT
    gen_random_uuid(),
    t.id,
    'Manager',
    'Operational access scoped to assigned teams.',
    '["pins.read","pins.write","pins.reassign","equipment.read","equipment.write","equipment.delete","inventory.read","inventory.write","inventory.delete","users.read","locations.read","analytics.read","chat.admin"]'::jsonb,
    'ALL',
    false,
    NOW()
FROM "Tenant" t;

INSERT INTO "Role" ("id", "tenantId", "name", "description", "permissions", "scope", "isLocked", "updatedAt")
SELECT
    gen_random_uuid(),
    t.id,
    'Manager + Incidents',
    'Operational access with incident management.',
    '["pins.read","pins.write","pins.reassign","equipment.read","equipment.write","equipment.delete","inventory.read","inventory.write","inventory.delete","incidents.read","incidents.write","incidents.delete","users.read","locations.read","analytics.read","chat.admin"]'::jsonb,
    'ALL',
    false,
    NOW()
FROM "Tenant" t;

INSERT INTO "Role" ("id", "tenantId", "name", "description", "permissions", "scope", "isLocked", "updatedAt")
SELECT
    gen_random_uuid(),
    t.id,
    'User',
    'Standard access scoped to assigned teams.',
    '["pins.read","pins.write","equipment.read","inventory.read","users.read","departments.read","locations.read"]'::jsonb,
    'TEAMS',
    false,
    NOW()
FROM "Tenant" t;

INSERT INTO "Role" ("id", "tenantId", "name", "description", "permissions", "scope", "isLocked", "updatedAt")
SELECT
    gen_random_uuid(),
    t.id,
    'User + Incidents',
    'Standard access with incident visibility.',
    '["pins.read","pins.write","equipment.read","inventory.read","incidents.read","incidents.write","users.read","departments.read","locations.read"]'::jsonb,
    'TEAMS',
    false,
    NOW()
FROM "Tenant" t;

-- ============================================================================
-- STEP 3: Add roleId column to User (nullable initially)
-- ============================================================================
ALTER TABLE "User" ADD COLUMN "roleId" TEXT;

-- ============================================================================
-- STEP 4: Map existing users to roles
-- ============================================================================
-- MANAGER + adminToolAccess → Admin
UPDATE "User" u SET "roleId" = r.id
FROM "Role" r
WHERE r."tenantId" = u."tenantId"
  AND r.name = 'Admin'
  AND u."_old_role" = 'MANAGER'
  AND u."adminToolAccess" = true;

-- SYSTEM → Admin
UPDATE "User" u SET "roleId" = r.id
FROM "Role" r
WHERE r."tenantId" = u."tenantId"
  AND r.name = 'Admin'
  AND u."_old_role" = 'SYSTEM'
  AND u."roleId" IS NULL;

-- MANAGER + incidentAccess → Manager + Incidents
UPDATE "User" u SET "roleId" = r.id
FROM "Role" r
WHERE r."tenantId" = u."tenantId"
  AND r.name = 'Manager + Incidents'
  AND u."_old_role" = 'MANAGER'
  AND u."adminToolAccess" = false
  AND u."incidentAccess" = true
  AND u."roleId" IS NULL;

-- MANAGER (remaining) → Manager
UPDATE "User" u SET "roleId" = r.id
FROM "Role" r
WHERE r."tenantId" = u."tenantId"
  AND r.name = 'Manager'
  AND u."_old_role" = 'MANAGER'
  AND u."roleId" IS NULL;

-- USER + incidentAccess → User + Incidents
UPDATE "User" u SET "roleId" = r.id
FROM "Role" r
WHERE r."tenantId" = u."tenantId"
  AND r.name = 'User + Incidents'
  AND u."_old_role" = 'USER'
  AND u."incidentAccess" = true
  AND u."roleId" IS NULL;

-- USER (remaining) → User
UPDATE "User" u SET "roleId" = r.id
FROM "Role" r
WHERE r."tenantId" = u."tenantId"
  AND r.name = 'User'
  AND u."roleId" IS NULL;

-- ============================================================================
-- STEP 5: Make roleId NOT NULL and add FK + index
-- ============================================================================
ALTER TABLE "User" ALTER COLUMN "roleId" SET NOT NULL;
CREATE INDEX "User_roleId_idx" ON "User"("roleId");
ALTER TABLE "User" ADD CONSTRAINT "User_roleId_fkey"
    FOREIGN KEY ("roleId") REFERENCES "Role"("id") ON DELETE RESTRICT ON UPDATE CASCADE;

-- ============================================================================
-- STEP 6: Drop temporary and old columns
-- ============================================================================
ALTER TABLE "User" DROP COLUMN "_old_role";
ALTER TABLE "User" DROP COLUMN "adminToolAccess";
DROP INDEX "User_incidentAccess_idx";
ALTER TABLE "User" DROP COLUMN "incidentAccess";
