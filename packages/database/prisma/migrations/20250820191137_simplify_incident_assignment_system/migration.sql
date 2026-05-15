/*
  Simplify Incident Assignment System Migration
  
  This migration handles both fresh and partially-migrated databases
  The old migration may have already dropped assigneeType, so we check first
*/

-- Step 1: Clear assigneeId for department-assigned incidents (only if assigneeType still exists)
DO $$ 
BEGIN
    IF EXISTS (SELECT 1 FROM information_schema.columns 
               WHERE table_name = 'Incident' AND column_name = 'assigneeType') THEN
        -- Clear assigneeId where it contains department IDs
        UPDATE "Incident" 
        SET "assigneeId" = NULL
        WHERE "assigneeType" = 'DEPARTMENT';
    END IF;
END $$;

-- Step 2: Drop the old constraint if it exists (for idempotency)
ALTER TABLE "Incident" DROP CONSTRAINT IF EXISTS "Incident_assignedDepartmentId_fkey1";

-- Step 3: Remove the assigneeType column if it exists
ALTER TABLE "Incident" DROP COLUMN IF EXISTS "assigneeType";

-- Step 4: Drop the AssigneeType enum if it exists
DROP TYPE IF EXISTS "AssigneeType";

-- Step 5: Create indexes for better performance
CREATE INDEX IF NOT EXISTS "Incident_assigneeId_idx" ON "Incident"("assigneeId");
CREATE INDEX IF NOT EXISTS "Incident_departmentId_idx" ON "Incident"("departmentId");

-- Step 6: Add foreign key constraints (with cleanup for safety)
-- First clean any orphaned employee references that might exist.
UPDATE "Incident" 
SET "assigneeId" = NULL
WHERE "assigneeId" IS NOT NULL 
  AND "assigneeId" NOT IN (SELECT "id" FROM "Employee");

-- Add the constraints
ALTER TABLE "Incident" DROP CONSTRAINT IF EXISTS "Incident_assigneeId_fkey";
ALTER TABLE "Incident" ADD CONSTRAINT "Incident_assigneeId_fkey" 
    FOREIGN KEY ("assigneeId") REFERENCES "Employee"("id") ON DELETE SET NULL ON UPDATE CASCADE;

ALTER TABLE "Incident" DROP CONSTRAINT IF EXISTS "Incident_departmentId_fkey";
ALTER TABLE "Incident" ADD CONSTRAINT "Incident_departmentId_fkey" 
    FOREIGN KEY ("departmentId") REFERENCES "Department"("id") ON DELETE RESTRICT ON UPDATE CASCADE;