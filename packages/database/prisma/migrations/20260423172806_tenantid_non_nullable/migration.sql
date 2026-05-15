-- Tighten `tenantId` from nullable to NOT NULL across the 16 models that were
-- relying on the Prisma auto-scoping extension to populate it at runtime.
--
-- Verified pre-migration (local + prod): zero rows have NULL "tenantId" in any
-- of these tables. The ALTER is a pure constraint tightening — no rows are
-- rewritten or touched. If the invariant holds, each statement is fast and
-- safe. If any row slipped in with NULL, the ALTER fails loudly and the whole
-- migration rolls back.
--
-- Foreign-key constraints already exist on every table; no FK changes needed.

ALTER TABLE "PushToken"       ALTER COLUMN "tenantId" SET NOT NULL;
ALTER TABLE "Notification"    ALTER COLUMN "tenantId" SET NOT NULL;
ALTER TABLE "Locations"       ALTER COLUMN "tenantId" SET NOT NULL;
ALTER TABLE "LocationSyncLog" ALTER COLUMN "tenantId" SET NOT NULL;
ALTER TABLE "Note"            ALTER COLUMN "tenantId" SET NOT NULL;
ALTER TABLE "NoteMention"     ALTER COLUMN "tenantId" SET NOT NULL;
ALTER TABLE "Equipment"       ALTER COLUMN "tenantId" SET NOT NULL;
ALTER TABLE "Pin"             ALTER COLUMN "tenantId" SET NOT NULL;
ALTER TABLE "PinCompletion"   ALTER COLUMN "tenantId" SET NOT NULL;
ALTER TABLE "PinLog"          ALTER COLUMN "tenantId" SET NOT NULL;
ALTER TABLE "PinLogFollower"  ALTER COLUMN "tenantId" SET NOT NULL;
ALTER TABLE "PinRecurrence"   ALTER COLUMN "tenantId" SET NOT NULL;
ALTER TABLE "ChecklistItem"   ALTER COLUMN "tenantId" SET NOT NULL;
ALTER TABLE "FormField"       ALTER COLUMN "tenantId" SET NOT NULL;
ALTER TABLE "FormFieldValue"  ALTER COLUMN "tenantId" SET NOT NULL;
ALTER TABLE "Media"           ALTER COLUMN "tenantId" SET NOT NULL;
