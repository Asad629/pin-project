-- Step 1: Add new typed columns
ALTER TABLE "PinRecurrence"
ADD COLUMN "templateTitle" TEXT NOT NULL DEFAULT '',
ADD COLUMN "templateDescription" TEXT,
ADD COLUMN "templateDepartmentId" TEXT NOT NULL DEFAULT '',
ADD COLUMN "templateAssigneeId" TEXT,
ADD COLUMN "templateReportedById" TEXT,
ADD COLUMN "templateUrgent" BOOLEAN NOT NULL DEFAULT false,
ADD COLUMN "templateIsPrivate" BOOLEAN NOT NULL DEFAULT false,
ADD COLUMN "templateCoordinates" TEXT,
ADD COLUMN "templateLevelId" TEXT,
ADD COLUMN "templateLocationId" TEXT,
ADD COLUMN "templateMappedinLocationId" TEXT,
ADD COLUMN "templateEquipmentId" TEXT;

-- Step 2: Backfill scalar template columns from templateData JSON
UPDATE "PinRecurrence" SET
  "templateTitle" = COALESCE("templateData"->>'title', ''),
  "templateDescription" = "templateData"->>'description',
  "templateDepartmentId" = COALESCE("templateData"->>'departmentId', ''),
  "templateAssigneeId" = "templateData"->>'assigneeId',
  "templateReportedById" = "templateData"->>'reportedById',
  "templateUrgent" = COALESCE(("templateData"->>'urgent')::boolean, false),
  "templateIsPrivate" = COALESCE(("templateData"->>'isPrivate')::boolean, false),
  "templateCoordinates" = "templateData"->>'coordinates',
  "templateLevelId" = "templateData"->>'levelId',
  "templateLocationId" = "templateData"->>'locationId',
  "templateMappedinLocationId" = "templateData"->>'mappedinLocationId',
  "templateEquipmentId" = "templateData"->>'equipmentId'
WHERE "templateData" IS NOT NULL;

-- Step 3: Backfill scheduling columns from templateData JSON
UPDATE "PinRecurrence" SET
  "firstDueDate" = "templateData"->>'firstDueDate',
  "daysBeforeDue" = COALESCE(("templateData"->>'daysBeforeDue')::integer, 0),
  "createOnFirstOfMonth" = COALESCE(("templateData"->>'createOnFirstOfMonth')::boolean, false),
  "hourlyStartTime" = "templateData"->>'hourlyStartTime',
  "hourlyEndTime" = "templateData"->>'hourlyEndTime',
  "pinGroupId" = "templateData"->>'pinGroupId'
WHERE "templateData" IS NOT NULL;

-- Step 4: Backfill RecurrenceFollower from templateData.followerIds + excludedFollowerIds
INSERT INTO "RecurrenceFollower" ("id", "recurrenceId", "employeeId", "excluded")
SELECT
  gen_random_uuid()::text,
  r."id",
  f.value::text,
  false
FROM "PinRecurrence" r,
     jsonb_array_elements_text(r."templateData"->'followerIds') AS f(value)
WHERE r."templateData" IS NOT NULL
  AND r."templateData"->'followerIds' IS NOT NULL
  AND jsonb_array_length(r."templateData"->'followerIds') > 0
ON CONFLICT ("recurrenceId", "employeeId") DO NOTHING;

INSERT INTO "RecurrenceFollower" ("id", "recurrenceId", "employeeId", "excluded")
SELECT
  gen_random_uuid()::text,
  r."id",
  f.value::text,
  true
FROM "PinRecurrence" r,
     jsonb_array_elements_text(r."templateData"->'excludedFollowerIds') AS f(value)
WHERE r."templateData" IS NOT NULL
  AND r."templateData"->'excludedFollowerIds' IS NOT NULL
  AND jsonb_array_length(r."templateData"->'excludedFollowerIds') > 0
ON CONFLICT ("recurrenceId", "employeeId") DO UPDATE SET "excluded" = true;

-- Step 5: Backfill RecurrenceMedia from templateData.mediaIds
INSERT INTO "RecurrenceMedia" ("id", "recurrenceId", "mediaId")
SELECT
  gen_random_uuid()::text,
  r."id",
  m.value::text
FROM "PinRecurrence" r,
     jsonb_array_elements_text(r."templateData"->'mediaIds') AS m(value)
WHERE r."templateData" IS NOT NULL
  AND r."templateData"->'mediaIds' IS NOT NULL
  AND jsonb_array_length(r."templateData"->'mediaIds') > 0
ON CONFLICT ("recurrenceId", "mediaId") DO NOTHING;

-- Step 6: Backfill RecurrenceChecklistItem from templateData.checklistItems
INSERT INTO "RecurrenceChecklistItem" ("id", "recurrenceId", "text", "position")
SELECT
  gen_random_uuid()::text,
  r."id",
  c.value::text,
  c.ordinality - 1
FROM "PinRecurrence" r,
     jsonb_array_elements_text(r."templateData"->'checklistItems') WITH ORDINALITY AS c(value, ordinality)
WHERE r."templateData" IS NOT NULL
  AND r."templateData"->'checklistItems' IS NOT NULL
  AND jsonb_array_length(r."templateData"->'checklistItems') > 0;

-- Step 7: Backfill RecurrenceFormField from templateData.formFields
INSERT INTO "RecurrenceFormField" ("id", "recurrenceId", "name", "position", "required")
SELECT
  gen_random_uuid()::text,
  r."id",
  ff->>'name',
  (ff->>'position')::integer,
  COALESCE((ff->>'required')::boolean, false)
FROM "PinRecurrence" r,
     jsonb_array_elements(r."templateData"->'formFields') AS ff
WHERE r."templateData" IS NOT NULL
  AND r."templateData"->'formFields' IS NOT NULL
  AND jsonb_array_length(r."templateData"->'formFields') > 0;

-- Step 8: Drop the JSON column
ALTER TABLE "PinRecurrence" DROP COLUMN "templateData";
