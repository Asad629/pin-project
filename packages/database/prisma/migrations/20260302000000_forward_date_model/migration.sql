-- Forward Date Model Migration
-- Replaces backward date model (daysBeforeDue, createOnFirstOfMonth, firstDueDate)
-- with forward date model (daysToComplete)

-- Step 1: Add new column
ALTER TABLE "PinRecurrence" ADD COLUMN "daysToComplete" INTEGER NOT NULL DEFAULT 0;

-- Step 2: Copy data (daysBeforeDue → daysToComplete, same numeric value)
UPDATE "PinRecurrence" SET "daysToComplete" = "daysBeforeDue";

-- Step 3: Drop old columns
ALTER TABLE "PinRecurrence" DROP COLUMN "daysBeforeDue";
ALTER TABLE "PinRecurrence" DROP COLUMN "createOnFirstOfMonth";
ALTER TABLE "PinRecurrence" DROP COLUMN "firstDueDate";
