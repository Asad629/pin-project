-- Add new columns (nullable initially)
ALTER TABLE "Employee" ADD COLUMN "firstName" TEXT;
ALTER TABLE "Employee" ADD COLUMN "lastName" TEXT;
ALTER TABLE "PlatformAdmin" ADD COLUMN "firstName" TEXT;
ALTER TABLE "PlatformAdmin" ADD COLUMN "lastName" TEXT;

-- Split existing data: first token = firstName, rest = lastName
UPDATE "Employee"
SET "firstName" = split_part("name", ' ', 1),
    "lastName" = CASE
      WHEN position(' ' in "name") > 0
      THEN substring("name" from position(' ' in "name") + 1)
      ELSE ''
    END;

UPDATE "PlatformAdmin"
SET "firstName" = split_part("name", ' ', 1),
    "lastName" = CASE
      WHEN position(' ' in "name") > 0
      THEN substring("name" from position(' ' in "name") + 1)
      ELSE ''
    END;

-- Make non-nullable
ALTER TABLE "Employee" ALTER COLUMN "firstName" SET NOT NULL;
ALTER TABLE "Employee" ALTER COLUMN "lastName" SET NOT NULL;
ALTER TABLE "PlatformAdmin" ALTER COLUMN "firstName" SET NOT NULL;
ALTER TABLE "PlatformAdmin" ALTER COLUMN "lastName" SET NOT NULL;

-- Drop old column
ALTER TABLE "Employee" DROP COLUMN "name";
ALTER TABLE "PlatformAdmin" DROP COLUMN "name";
