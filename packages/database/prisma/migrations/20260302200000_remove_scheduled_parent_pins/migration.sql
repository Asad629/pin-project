-- 1. Drop the FK constraint first
ALTER TABLE "PinRecurrence" DROP CONSTRAINT IF EXISTS "PinRecurrence_basePinId_fkey";

-- 2. Drop the unique index and column (no need to null — just drop it)
DROP INDEX IF EXISTS "PinRecurrence_basePinId_key";
ALTER TABLE "PinRecurrence" DROP COLUMN "basePinId";

-- 4. Add deletedAt column to PinRecurrence for soft-delete support
ALTER TABLE "PinRecurrence" ADD COLUMN "deletedAt" TIMESTAMP(3);
CREATE INDEX "PinRecurrence_deletedAt_idx" ON "PinRecurrence"("deletedAt");

-- 5. Delete all SCHEDULED parent pins (their PinLogs cascade-delete automatically)
DELETE FROM "Pin" WHERE "status" = 'SCHEDULED';

-- 6. Recreate PinStatus enum without SCHEDULED
-- Drop defaults first to allow the enum cast
ALTER TABLE "Pin" ALTER COLUMN "status" DROP DEFAULT;
ALTER TABLE "PinLog" ALTER COLUMN "oldStatus" DROP DEFAULT;
ALTER TABLE "PinLog" ALTER COLUMN "newStatus" DROP DEFAULT;

ALTER TYPE "PinStatus" RENAME TO "PinStatus_old";
CREATE TYPE "PinStatus" AS ENUM ('TODO', 'IN_PROGRESS', 'BLOCKED', 'CANCELLED', 'COMPLETE');
ALTER TABLE "Pin" ALTER COLUMN "status" TYPE "PinStatus" USING "status"::text::"PinStatus";
ALTER TABLE "PinLog" ALTER COLUMN "oldStatus" TYPE "PinStatus" USING "oldStatus"::text::"PinStatus";
ALTER TABLE "PinLog" ALTER COLUMN "newStatus" TYPE "PinStatus" USING "newStatus"::text::"PinStatus";
DROP TYPE "PinStatus_old";

-- Restore default
ALTER TABLE "Pin" ALTER COLUMN "status" SET DEFAULT 'TODO'::"PinStatus";

-- 7. Remove recurrenceTemplate relation from Pin (it was a virtual relation, no column to drop)
