-- Create the new enum type with all desired values
CREATE TYPE "RecurrenceFrequency_new" AS ENUM ('HOURLY', 'DAILY', 'WEEKLY', 'BIWEEKLY', 'MONTHLY', 'EVERY_3_MONTHS', 'EVERY_6_MONTHS', 'YEARLY');

-- Convert column to text, remap old values, then cast to new enum
ALTER TABLE "PinRecurrence" ALTER COLUMN "frequency" TYPE text;

UPDATE "PinRecurrence" SET "frequency" = 'EVERY_3_MONTHS' WHERE "frequency" = 'QUARTERLY';
UPDATE "PinRecurrence" SET "frequency" = 'EVERY_6_MONTHS' WHERE "frequency" = 'SEMI_ANNUAL';

ALTER TABLE "PinRecurrence" ALTER COLUMN "frequency" TYPE "RecurrenceFrequency_new" USING "frequency"::"RecurrenceFrequency_new";

-- Drop old enum, rename new one to original name
DROP TYPE "RecurrenceFrequency";
ALTER TYPE "RecurrenceFrequency_new" RENAME TO "RecurrenceFrequency";
