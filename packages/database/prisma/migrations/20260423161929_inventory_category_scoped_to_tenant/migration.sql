-- Scope InventoryCategory to tenants.
--
-- Strategy:
--  1. Drop the global `name` unique so we can insert per-tenant copies
--     sharing the same names.
--  2. Add `tenantId` as nullable.
--  3. Assign every existing row to a canonical tenant (the lowest Tenant.id
--     per category), so existing rows keep their ids — Inventory FKs for that
--     tenant continue to resolve.
--  4. Insert a fresh copy of each category for every other tenant.
--  5. Repoint Inventory.categoryId to each tenant's own copy.
--  6. Drop any leftover rows still without a tenant.
--  7. Enforce NOT NULL + FK + composite unique + index.

DROP INDEX IF EXISTS "InventoryCategory_name_key";

ALTER TABLE "InventoryCategory"
  ADD COLUMN "tenantId" TEXT;

WITH canonical AS (
  SELECT ic.id AS category_id, MIN(t.id) AS tenant_id
  FROM "InventoryCategory" ic
  CROSS JOIN "Tenant" t
  GROUP BY ic.id
)
UPDATE "InventoryCategory" ic
SET "tenantId" = canonical.tenant_id
FROM canonical
WHERE ic.id = canonical.category_id;

INSERT INTO "InventoryCategory" (id, name, "tenantId", "createdAt", "updatedAt")
SELECT gen_random_uuid()::text, ic.name, t.id, NOW(), NOW()
FROM "InventoryCategory" ic
CROSS JOIN "Tenant" t
WHERE ic."tenantId" IS NOT NULL
  AND t.id <> ic."tenantId"
  AND NOT EXISTS (
    SELECT 1 FROM "InventoryCategory" existing
    WHERE existing."tenantId" = t.id
      AND existing.name = ic.name
  );

UPDATE "Inventory" inv
SET "categoryId" = own.id
FROM "InventoryCategory" old_cat, "InventoryCategory" own
WHERE inv."categoryId" = old_cat.id
  AND own.name = old_cat.name
  AND own."tenantId" = inv."tenantId"
  AND own.id <> old_cat.id;

DELETE FROM "InventoryCategory" WHERE "tenantId" IS NULL;

ALTER TABLE "InventoryCategory"
  ALTER COLUMN "tenantId" SET NOT NULL;

CREATE UNIQUE INDEX "InventoryCategory_tenantId_name_key"
  ON "InventoryCategory" ("tenantId", name);

CREATE INDEX "InventoryCategory_tenantId_idx"
  ON "InventoryCategory" ("tenantId");

ALTER TABLE "InventoryCategory"
  ADD CONSTRAINT "InventoryCategory_tenantId_fkey"
  FOREIGN KEY ("tenantId") REFERENCES "Tenant"(id)
  ON DELETE RESTRICT ON UPDATE CASCADE;
