-- Add soft-delete markers to user-facing tenant domain/config records that
-- previously hard-deleted app data.
ALTER TABLE "Equipment" ADD COLUMN "deletedAt" TIMESTAMP(3);
ALTER TABLE "EquipmentType" ADD COLUMN "deletedAt" TIMESTAMP(3);
ALTER TABLE "Manufacturer" ADD COLUMN "deletedAt" TIMESTAMP(3);
ALTER TABLE "Inventory" ADD COLUMN "deletedAt" TIMESTAMP(3);
ALTER TABLE "InventoryCategory" ADD COLUMN "deletedAt" TIMESTAMP(3);
ALTER TABLE "InventorySupplier" ADD COLUMN "deletedAt" TIMESTAMP(3);
ALTER TABLE "Department" ADD COLUMN "deletedAt" TIMESTAMP(3);
ALTER TABLE "Role" ADD COLUMN "deletedAt" TIMESTAMP(3);
ALTER TABLE "Note" ADD COLUMN "deletedAt" TIMESTAMP(3);
ALTER TABLE "Media" ADD COLUMN "deletedAt" TIMESTAMP(3);
ALTER TABLE "ProjectPinCategory" ADD COLUMN "deletedAt" TIMESTAMP(3);
ALTER TABLE "LocationEmergencyContact" ADD COLUMN "deletedAt" TIMESTAMP(3);

UPDATE "Note"
SET "deletedAt" = "createdAt"
WHERE "deleted" = true AND "deletedAt" IS NULL;

CREATE INDEX "Equipment_deletedAt_idx" ON "Equipment"("deletedAt");
CREATE INDEX "EquipmentType_deletedAt_idx" ON "EquipmentType"("deletedAt");
CREATE INDEX "Manufacturer_deletedAt_idx" ON "Manufacturer"("deletedAt");
CREATE INDEX "Inventory_deletedAt_idx" ON "Inventory"("deletedAt");
CREATE INDEX "InventoryCategory_deletedAt_idx" ON "InventoryCategory"("deletedAt");
CREATE INDEX "InventorySupplier_deletedAt_idx" ON "InventorySupplier"("deletedAt");
CREATE INDEX "Department_deletedAt_idx" ON "Department"("deletedAt");
CREATE INDEX "Role_deletedAt_idx" ON "Role"("deletedAt");
CREATE INDEX "Note_deletedAt_idx" ON "Note"("deletedAt");
CREATE INDEX "Media_deletedAt_idx" ON "Media"("deletedAt");
CREATE INDEX "ProjectPinCategory_deletedAt_idx" ON "ProjectPinCategory"("deletedAt");
CREATE INDEX "LocationEmergencyContact_deletedAt_idx" ON "LocationEmergencyContact"("deletedAt");

CREATE INDEX "EquipmentType_tenantId_name_idx" ON "EquipmentType"("tenantId", "name");
CREATE INDEX "Manufacturer_tenantId_name_idx" ON "Manufacturer"("tenantId", "name");
CREATE INDEX "InventoryCategory_tenantId_name_idx" ON "InventoryCategory"("tenantId", "name");
CREATE INDEX "InventorySupplier_tenantId_name_idx" ON "InventorySupplier"("tenantId", "name");
CREATE INDEX "Department_tenantId_name_idx" ON "Department"("tenantId", "name");
CREATE INDEX "Role_tenantId_name_idx" ON "Role"("tenantId", "name");
CREATE INDEX "ProjectPinCategory_projectId_name_idx" ON "ProjectPinCategory"("projectId", "name");

DROP INDEX IF EXISTS "EquipmentType_name_tenantId_key";
DROP INDEX IF EXISTS "Manufacturer_name_tenantId_key";
DROP INDEX IF EXISTS "InventoryCategory_tenantId_name_key";
DROP INDEX IF EXISTS "Department_name_tenantId_key";
DROP INDEX IF EXISTS "Role_tenantId_name_key";
DROP INDEX IF EXISTS "ProjectPinCategory_projectId_name_key";
DROP INDEX IF EXISTS "Media_url_key";

CREATE UNIQUE INDEX "EquipmentType_name_tenantId_active_key" ON "EquipmentType"("name", "tenantId") WHERE "deletedAt" IS NULL;
CREATE UNIQUE INDEX "Manufacturer_name_tenantId_active_key" ON "Manufacturer"("name", "tenantId") WHERE "deletedAt" IS NULL;
CREATE UNIQUE INDEX "InventoryCategory_tenantId_name_active_key" ON "InventoryCategory"("tenantId", "name") WHERE "deletedAt" IS NULL;
CREATE UNIQUE INDEX "Department_name_tenantId_active_key" ON "Department"("name", "tenantId") WHERE "deletedAt" IS NULL;
CREATE UNIQUE INDEX "Role_tenantId_name_active_key" ON "Role"("tenantId", "name") WHERE "deletedAt" IS NULL;
CREATE UNIQUE INDEX "ProjectPinCategory_projectId_name_active_key" ON "ProjectPinCategory"("projectId", "name") WHERE "deletedAt" IS NULL;
CREATE UNIQUE INDEX "Media_url_active_key" ON "Media"("url") WHERE "deletedAt" IS NULL;
