/*
  Warnings:

  - You are about to drop the column `isIncidentsTeam` on the `Department` table. All the data in the column will be lost.

*/

-- Step 1: Drop foreign key constraint (will be re-added with ON DELETE SET NULL)
ALTER TABLE "Pin" DROP CONSTRAINT "Pin_departmentId_fkey";

-- Step 2: Add incidentAccess column to Employee (BEFORE dropping isIncidentsTeam)
ALTER TABLE "Employee" ADD COLUMN "incidentAccess" BOOLEAN NOT NULL DEFAULT false;

-- Step 3: Migrate existing access from department-based to direct permission
-- Employees in incidents dept get incidentAccess
UPDATE "Employee" e
SET "incidentAccess" = true
WHERE e."departmentId" IN (
  SELECT d.id FROM "Department" d WHERE d."isIncidentsTeam" = true
);

-- Managers of incidents dept get incidentAccess
UPDATE "Employee" e
SET "incidentAccess" = true
WHERE e.id IN (
  SELECT dm."A"
  FROM "_DepartmentManagers" dm
  JOIN "Department" d ON dm."B" = d.id
  WHERE d."isIncidentsTeam" = true
);

-- Step 4: Make Pin.departmentId nullable
ALTER TABLE "Pin" ALTER COLUMN "departmentId" DROP NOT NULL;

-- Step 5: Set all incident departmentIds to null (decouple incidents from departments)
UPDATE "Pin"
SET "departmentId" = NULL
WHERE "isIncident" = true;

-- Step 6: Drop indexes that reference isIncidentsTeam
DROP INDEX "Department_isIncidentsTeam_idx";
DROP INDEX "Pin_isIncident_departmentId_idx";

-- Step 7: Drop the isIncidentsTeam column (after data migration)
ALTER TABLE "Department" DROP COLUMN "isIncidentsTeam";

-- Step 8: Create new indexes
CREATE INDEX "Employee_incidentAccess_idx" ON "Employee"("incidentAccess");
CREATE INDEX "Pin_isIncident_idx" ON "Pin"("isIncident");

-- Step 9: Add back foreign key with ON DELETE SET NULL
ALTER TABLE "Pin" ADD CONSTRAINT "Pin_departmentId_fkey" FOREIGN KEY ("departmentId") REFERENCES "Department"("id") ON DELETE SET NULL ON UPDATE CASCADE;
