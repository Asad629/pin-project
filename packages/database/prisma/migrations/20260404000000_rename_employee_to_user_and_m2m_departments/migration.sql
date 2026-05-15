-- ============================================================================
-- Migration: Employee -> User rename + Many-to-Many departments
-- ============================================================================
-- This migration:
-- 1. Creates UserDepartment join table and populates it from existing data
-- 2. Swaps implicit m2m columns (alphabetical order changes: Employee->User)
-- 3. Renames Employee table to User (and all related tables/columns/constraints)
-- 4. Drops old department-access structures
-- ============================================================================

-- ============================================================================
-- STEP 1: Create UserDepartment table
-- ============================================================================
CREATE TABLE "UserDepartment" (
    "id" TEXT NOT NULL,
    "userId" TEXT NOT NULL,
    "departmentId" TEXT NOT NULL,
    "createdAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    CONSTRAINT "UserDepartment_pkey" PRIMARY KEY ("id")
);

CREATE UNIQUE INDEX "UserDepartment_userId_departmentId_key" ON "UserDepartment"("userId", "departmentId");
CREATE INDEX "UserDepartment_userId_idx" ON "UserDepartment"("userId");
CREATE INDEX "UserDepartment_departmentId_idx" ON "UserDepartment"("departmentId");

-- ============================================================================
-- STEP 2: Populate UserDepartment from existing data
-- ============================================================================
-- From Employee.departmentId (primary department for all non-deleted employees)
INSERT INTO "UserDepartment" ("id", "userId", "departmentId")
SELECT gen_random_uuid(), "id", "departmentId"
FROM "Employee"
WHERE "departmentId" IS NOT NULL;

-- From _DepartmentManagers (managed departments, skip duplicates)
INSERT INTO "UserDepartment" ("id", "userId", "departmentId")
SELECT gen_random_uuid(), dm."B", dm."A"
FROM "_DepartmentManagers" dm
WHERE NOT EXISTS (
    SELECT 1 FROM "UserDepartment" ud
    WHERE ud."userId" = dm."B" AND ud."departmentId" = dm."A"
);

-- ============================================================================
-- STEP 3: Swap columns in _PinFollowers implicit m2m
-- ============================================================================
-- Before: A = Employee.id (E < P), B = Pin.id
-- After rename: Prisma expects A = Pin.id (P < U), B = User.id
-- We need to swap the data in columns A and B
CREATE TABLE "_PinFollowers_new" (
    "A" TEXT NOT NULL,
    "B" TEXT NOT NULL
);
INSERT INTO "_PinFollowers_new" ("A", "B")
SELECT "B", "A" FROM "_PinFollowers";
DROP TABLE "_PinFollowers";
ALTER TABLE "_PinFollowers_new" RENAME TO "_PinFollowers";
ALTER TABLE "_PinFollowers" ADD CONSTRAINT "_PinFollowers_AB_pkey" PRIMARY KEY ("A", "B");
CREATE INDEX "_PinFollowers_B_index" ON "_PinFollowers"("B");

-- ============================================================================
-- STEP 4: Swap columns in _IncidentFollowers implicit m2m
-- ============================================================================
-- Before: A = Employee.id (E < I), B = Incident.id
-- After rename: Prisma expects A = Incident.id (I < U), B = User.id
CREATE TABLE "_IncidentFollowers_new" (
    "A" TEXT NOT NULL,
    "B" TEXT NOT NULL
);
INSERT INTO "_IncidentFollowers_new" ("A", "B")
SELECT "B", "A" FROM "_IncidentFollowers";
DROP TABLE "_IncidentFollowers";
ALTER TABLE "_IncidentFollowers_new" RENAME TO "_IncidentFollowers";
ALTER TABLE "_IncidentFollowers" ADD CONSTRAINT "_IncidentFollowers_AB_pkey" PRIMARY KEY ("A", "B");
CREATE INDEX "_IncidentFollowers_B_index" ON "_IncidentFollowers"("B");

-- ============================================================================
-- STEP 5: Drop _DepartmentManagers (replaced by UserDepartment)
-- ============================================================================
DROP TABLE "_DepartmentManagers";

-- ============================================================================
-- STEP 6: Drop departmentId from Employee (before table rename)
-- ============================================================================
-- This also drops the Employee_departmentId_fkey FK constraint automatically
ALTER TABLE "Employee" DROP COLUMN "departmentId";

-- ============================================================================
-- STEP 7: Rename Employee table to User
-- ============================================================================
ALTER TABLE "Employee" RENAME TO "User";

-- Rename Employee indexes
ALTER INDEX "Employee_pkey" RENAME TO "User_pkey";
ALTER INDEX "Employee_deletedAt_idx" RENAME TO "User_deletedAt_idx";
ALTER INDEX "Employee_email_idx" RENAME TO "User_email_idx";
ALTER INDEX "Employee_email_tenantId_key" RENAME TO "User_email_tenantId_key";
ALTER INDEX "Employee_incidentAccess_idx" RENAME TO "User_incidentAccess_idx";
ALTER INDEX "Employee_phone_tenantId_key" RENAME TO "User_phone_tenantId_key";
ALTER INDEX "Employee_tenantId_idx" RENAME TO "User_tenantId_idx";

-- Rename Employee FK constraint
ALTER TABLE "User" RENAME CONSTRAINT "Employee_tenantId_fkey" TO "User_tenantId_fkey";

-- ============================================================================
-- STEP 8: Rename EmployeeCredentials table to UserCredentials
-- ============================================================================
ALTER TABLE "EmployeeCredentials" RENAME TO "UserCredentials";
ALTER TABLE "UserCredentials" RENAME COLUMN "employeeId" TO "userId";

-- Rename indexes
ALTER INDEX "EmployeeCredentials_pkey" RENAME TO "UserCredentials_pkey";
ALTER INDEX "EmployeeCredentials_employeeId_key" RENAME TO "UserCredentials_userId_key";
ALTER INDEX "EmployeeCredentials_tenantId_idx" RENAME TO "UserCredentials_tenantId_idx";

-- Rename FK constraints
ALTER TABLE "UserCredentials" RENAME CONSTRAINT "EmployeeCredentials_employeeId_fkey" TO "UserCredentials_userId_fkey";
ALTER TABLE "UserCredentials" RENAME CONSTRAINT "EmployeeCredentials_tenantId_fkey" TO "UserCredentials_tenantId_fkey";

-- ============================================================================
-- STEP 9: Rename RelProjectEmployee table to RelProjectUser
-- ============================================================================
ALTER TABLE "RelProjectEmployee" RENAME TO "RelProjectUser";
ALTER TABLE "RelProjectUser" RENAME COLUMN "employeeId" TO "userId";
ALTER TABLE "RelProjectUser" RENAME COLUMN "addedById" TO "addedByUserId";

-- Rename indexes
ALTER INDEX "RelProjectEmployee_pkey" RENAME TO "RelProjectUser_pkey";
ALTER INDEX "RelProjectEmployee_tenantId_idx" RENAME TO "RelProjectUser_tenantId_idx";

-- Rename FK constraints
ALTER TABLE "RelProjectUser" RENAME CONSTRAINT "RelProjectEmployee_employeeId_fkey" TO "RelProjectUser_userId_fkey";
ALTER TABLE "RelProjectUser" RENAME CONSTRAINT "RelProjectEmployee_addedById_fkey" TO "RelProjectUser_addedByUserId_fkey";
ALTER TABLE "RelProjectUser" RENAME CONSTRAINT "RelProjectEmployee_projectId_fkey" TO "RelProjectUser_projectId_fkey";
ALTER TABLE "RelProjectUser" RENAME CONSTRAINT "RelProjectEmployee_tenantId_fkey" TO "RelProjectUser_tenantId_fkey";

-- ============================================================================
-- STEP 10: Rename employeeId columns in other tables
-- ============================================================================

-- RefreshToken
ALTER TABLE "RefreshToken" RENAME COLUMN "employeeId" TO "userId";
ALTER INDEX "RefreshToken_employeeId_idx" RENAME TO "RefreshToken_userId_idx";
ALTER TABLE "RefreshToken" RENAME CONSTRAINT "RefreshToken_employeeId_fkey" TO "RefreshToken_userId_fkey";

-- PasswordResetToken
ALTER TABLE "PasswordResetToken" RENAME COLUMN "employeeId" TO "userId";
ALTER INDEX "PasswordResetToken_employeeId_key" RENAME TO "PasswordResetToken_userId_key";
ALTER TABLE "PasswordResetToken" RENAME CONSTRAINT "PasswordResetToken_employeeId_fkey" TO "PasswordResetToken_userId_fkey";

-- PushToken
ALTER TABLE "PushToken" RENAME COLUMN "employeeId" TO "userId";
ALTER INDEX "PushToken_employeeId_idx" RENAME TO "PushToken_userId_idx";
ALTER TABLE "PushToken" RENAME CONSTRAINT "PushToken_employeeId_fkey" TO "PushToken_userId_fkey";

-- PinLogFollower
ALTER TABLE "PinLogFollower" RENAME COLUMN "employeeId" TO "userId";
ALTER INDEX "PinLogFollower_employeeId_idx" RENAME TO "PinLogFollower_userId_idx";
ALTER INDEX "PinLogFollower_pinLogId_employeeId_key" RENAME TO "PinLogFollower_pinLogId_userId_key";
ALTER TABLE "PinLogFollower" RENAME CONSTRAINT "PinLogFollower_employeeId_fkey" TO "PinLogFollower_userId_fkey";

-- RecurrenceFollower
ALTER TABLE "RecurrenceFollower" RENAME COLUMN "employeeId" TO "userId";
ALTER INDEX "RecurrenceFollower_employeeId_idx" RENAME TO "RecurrenceFollower_userId_idx";
ALTER INDEX "RecurrenceFollower_recurrenceId_employeeId_key" RENAME TO "RecurrenceFollower_recurrenceId_userId_key";
ALTER TABLE "RecurrenceFollower" RENAME CONSTRAINT "RecurrenceFollower_employeeId_fkey" TO "RecurrenceFollower_userId_fkey";

-- IncidentLogFollower
ALTER TABLE "IncidentLogFollower" RENAME COLUMN "employeeId" TO "userId";
ALTER INDEX "IncidentLogFollower_employeeId_idx" RENAME TO "IncidentLogFollower_userId_idx";
ALTER INDEX "IncidentLogFollower_incidentLogId_employeeId_key" RENAME TO "IncidentLogFollower_incidentLogId_userId_key";
ALTER TABLE "IncidentLogFollower" RENAME CONSTRAINT "IncidentLogFollower_employeeId_fkey" TO "IncidentLogFollower_userId_fkey";

-- Note
ALTER TABLE "Note" RENAME COLUMN "employeeId" TO "userId";
ALTER INDEX "Note_employeeId_idx" RENAME TO "Note_userId_idx";
ALTER TABLE "Note" RENAME CONSTRAINT "Note_employeeId_fkey" TO "Note_userId_fkey";

-- NoteMention
ALTER TABLE "NoteMention" RENAME COLUMN "mentionedId" TO "mentionedUserId";
ALTER INDEX "NoteMention_mentionedId_idx" RENAME TO "NoteMention_mentionedUserId_idx";
ALTER INDEX "NoteMention_noteId_mentionedId_key" RENAME TO "NoteMention_noteId_mentionedUserId_key";
ALTER TABLE "NoteMention" RENAME CONSTRAINT "NoteMention_mentionedId_fkey" TO "NoteMention_mentionedUserId_fkey";

-- Notification
ALTER TABLE "Notification" RENAME COLUMN "actionByEmployeeId" TO "actionByUserId";
ALTER INDEX "Notification_actionByEmployeeId_idx" RENAME TO "Notification_actionByUserId_idx";
ALTER TABLE "Notification" RENAME CONSTRAINT "Notification_actionByEmployeeId_fkey" TO "Notification_actionByUserId_fkey";

-- ============================================================================
-- STEP 11: Add FK constraints for UserDepartment
-- ============================================================================
ALTER TABLE "UserDepartment" ADD CONSTRAINT "UserDepartment_userId_fkey"
    FOREIGN KEY ("userId") REFERENCES "User"("id") ON DELETE CASCADE ON UPDATE CASCADE;
ALTER TABLE "UserDepartment" ADD CONSTRAINT "UserDepartment_departmentId_fkey"
    FOREIGN KEY ("departmentId") REFERENCES "Department"("id") ON DELETE CASCADE ON UPDATE CASCADE;

-- ============================================================================
-- STEP 12: Add FK constraints for _PinFollowers and _IncidentFollowers
-- ============================================================================
-- After swap: A = Pin.id, B = User.id
ALTER TABLE "_PinFollowers" ADD CONSTRAINT "_PinFollowers_A_fkey"
    FOREIGN KEY ("A") REFERENCES "Pin"("id") ON DELETE CASCADE ON UPDATE CASCADE;
ALTER TABLE "_PinFollowers" ADD CONSTRAINT "_PinFollowers_B_fkey"
    FOREIGN KEY ("B") REFERENCES "User"("id") ON DELETE CASCADE ON UPDATE CASCADE;

-- After swap: A = Incident.id, B = User.id
ALTER TABLE "_IncidentFollowers" ADD CONSTRAINT "_IncidentFollowers_A_fkey"
    FOREIGN KEY ("A") REFERENCES "Incident"("id") ON DELETE CASCADE ON UPDATE CASCADE;
ALTER TABLE "_IncidentFollowers" ADD CONSTRAINT "_IncidentFollowers_B_fkey"
    FOREIGN KEY ("B") REFERENCES "User"("id") ON DELETE CASCADE ON UPDATE CASCADE;
