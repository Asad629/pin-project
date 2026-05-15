-- ============================================================================
-- Migration: Convert project relations to implicit many-to-many
-- ============================================================================
-- Drops: RelProjectUser, RelProjectPin, RelProjectDepartment,
--         RelProjectPinCategory, ProjectRole enum
-- Creates: Implicit m2m tables for editors, viewers, departments, pins,
--          and pin categories
-- ============================================================================

-- ============================================================================
-- STEP 1: Drop old explicit join tables (cascade FKs)
-- ============================================================================
DROP TABLE IF EXISTS "RelProjectPinCategory" CASCADE;
DROP TABLE IF EXISTS "RelProjectPin" CASCADE;
DROP TABLE IF EXISTS "RelProjectUser" CASCADE;
DROP TABLE IF EXISTS "RelProjectDepartment" CASCADE;

-- ============================================================================
-- STEP 2: Drop ProjectRole enum
-- ============================================================================
DROP TYPE IF EXISTS "ProjectRole";

-- ============================================================================
-- STEP 3: Create implicit m2m tables
-- ============================================================================

-- Project <-> User (Editors)
CREATE TABLE "_ProjectEditors" (
    "A" TEXT NOT NULL,
    "B" TEXT NOT NULL,
    CONSTRAINT "_ProjectEditors_AB_pkey" PRIMARY KEY ("A","B")
);
CREATE INDEX "_ProjectEditors_B_index" ON "_ProjectEditors"("B");
ALTER TABLE "_ProjectEditors" ADD CONSTRAINT "_ProjectEditors_A_fkey"
    FOREIGN KEY ("A") REFERENCES "Project"("id") ON DELETE CASCADE ON UPDATE CASCADE;
ALTER TABLE "_ProjectEditors" ADD CONSTRAINT "_ProjectEditors_B_fkey"
    FOREIGN KEY ("B") REFERENCES "User"("id") ON DELETE CASCADE ON UPDATE CASCADE;

-- Project <-> User (Viewers)
CREATE TABLE "_ProjectViewers" (
    "A" TEXT NOT NULL,
    "B" TEXT NOT NULL,
    CONSTRAINT "_ProjectViewers_AB_pkey" PRIMARY KEY ("A","B")
);
CREATE INDEX "_ProjectViewers_B_index" ON "_ProjectViewers"("B");
ALTER TABLE "_ProjectViewers" ADD CONSTRAINT "_ProjectViewers_A_fkey"
    FOREIGN KEY ("A") REFERENCES "Project"("id") ON DELETE CASCADE ON UPDATE CASCADE;
ALTER TABLE "_ProjectViewers" ADD CONSTRAINT "_ProjectViewers_B_fkey"
    FOREIGN KEY ("B") REFERENCES "User"("id") ON DELETE CASCADE ON UPDATE CASCADE;

-- Project <-> Department (Editor Departments)
CREATE TABLE "_ProjectEditorDepts" (
    "A" TEXT NOT NULL,
    "B" TEXT NOT NULL,
    CONSTRAINT "_ProjectEditorDepts_AB_pkey" PRIMARY KEY ("A","B")
);
CREATE INDEX "_ProjectEditorDepts_B_index" ON "_ProjectEditorDepts"("B");
ALTER TABLE "_ProjectEditorDepts" ADD CONSTRAINT "_ProjectEditorDepts_A_fkey"
    FOREIGN KEY ("A") REFERENCES "Department"("id") ON DELETE CASCADE ON UPDATE CASCADE;
ALTER TABLE "_ProjectEditorDepts" ADD CONSTRAINT "_ProjectEditorDepts_B_fkey"
    FOREIGN KEY ("B") REFERENCES "Project"("id") ON DELETE CASCADE ON UPDATE CASCADE;

-- Project <-> Department (Viewer Departments)
CREATE TABLE "_ProjectViewerDepts" (
    "A" TEXT NOT NULL,
    "B" TEXT NOT NULL,
    CONSTRAINT "_ProjectViewerDepts_AB_pkey" PRIMARY KEY ("A","B")
);
CREATE INDEX "_ProjectViewerDepts_B_index" ON "_ProjectViewerDepts"("B");
ALTER TABLE "_ProjectViewerDepts" ADD CONSTRAINT "_ProjectViewerDepts_A_fkey"
    FOREIGN KEY ("A") REFERENCES "Department"("id") ON DELETE CASCADE ON UPDATE CASCADE;
ALTER TABLE "_ProjectViewerDepts" ADD CONSTRAINT "_ProjectViewerDepts_B_fkey"
    FOREIGN KEY ("B") REFERENCES "Project"("id") ON DELETE CASCADE ON UPDATE CASCADE;

-- Project <-> Pin
CREATE TABLE "_ProjectPins" (
    "A" TEXT NOT NULL,
    "B" TEXT NOT NULL,
    CONSTRAINT "_ProjectPins_AB_pkey" PRIMARY KEY ("A","B")
);
CREATE INDEX "_ProjectPins_B_index" ON "_ProjectPins"("B");
ALTER TABLE "_ProjectPins" ADD CONSTRAINT "_ProjectPins_A_fkey"
    FOREIGN KEY ("A") REFERENCES "Pin"("id") ON DELETE CASCADE ON UPDATE CASCADE;
ALTER TABLE "_ProjectPins" ADD CONSTRAINT "_ProjectPins_B_fkey"
    FOREIGN KEY ("B") REFERENCES "Project"("id") ON DELETE CASCADE ON UPDATE CASCADE;

-- ProjectPinCategory <-> Pin
CREATE TABLE "_PinToProjectPinCategory" (
    "A" TEXT NOT NULL,
    "B" TEXT NOT NULL,
    CONSTRAINT "_PinToProjectPinCategory_AB_pkey" PRIMARY KEY ("A","B")
);
CREATE INDEX "_PinToProjectPinCategory_B_index" ON "_PinToProjectPinCategory"("B");
ALTER TABLE "_PinToProjectPinCategory" ADD CONSTRAINT "_PinToProjectPinCategory_A_fkey"
    FOREIGN KEY ("A") REFERENCES "Pin"("id") ON DELETE CASCADE ON UPDATE CASCADE;
ALTER TABLE "_PinToProjectPinCategory" ADD CONSTRAINT "_PinToProjectPinCategory_B_fkey"
    FOREIGN KEY ("B") REFERENCES "ProjectPinCategory"("id") ON DELETE CASCADE ON UPDATE CASCADE;
