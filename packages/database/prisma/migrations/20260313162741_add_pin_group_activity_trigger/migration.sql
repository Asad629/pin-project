-- Trigger: auto-update PinGroup.lastActivityAt when pins are inserted, moved, or removed from a group.
-- This covers all code paths (API, cron jobs, bulk ops) without requiring manual application-level updates.

CREATE OR REPLACE FUNCTION update_pin_group_last_activity()
RETURNS TRIGGER AS $$
BEGIN
  IF TG_OP = 'DELETE' THEN
    IF OLD."groupId" IS NOT NULL THEN
      UPDATE "PinGroup" SET "lastActivityAt" = NOW() WHERE id = OLD."groupId";
    END IF;
    RETURN OLD;
  END IF;

  -- INSERT or UPDATE: touch the new group
  IF NEW."groupId" IS NOT NULL THEN
    UPDATE "PinGroup" SET "lastActivityAt" = NOW() WHERE id = NEW."groupId";
  END IF;

  -- UPDATE: if pin moved out of a group, touch the old group too
  IF TG_OP = 'UPDATE' AND OLD."groupId" IS NOT NULL AND OLD."groupId" IS DISTINCT FROM NEW."groupId" THEN
    UPDATE "PinGroup" SET "lastActivityAt" = NOW() WHERE id = OLD."groupId";
  END IF;

  RETURN NEW;
END;
$$ LANGUAGE plpgsql;

CREATE TRIGGER pin_group_activity_trigger
AFTER INSERT OR UPDATE OR DELETE ON "Pin"
FOR EACH ROW
EXECUTE FUNCTION update_pin_group_last_activity();
