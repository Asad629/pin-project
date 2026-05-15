-- Strip Editor/Viewer + per-document permissions; introduce followers model.
-- Followers = single source of access. Backfilled from union of:
--   1. Project.createdById
--   2. _ProjectEditors
--   3. _ProjectViewers
--   4. members of _ProjectEditorDepts via UserDepartment
--   5. members of _ProjectViewerDepts via UserDepartment

-- AlterEnum
ALTER TYPE "ProjectAction" ADD VALUE 'FOLLOWERS_ADDED';
ALTER TYPE "ProjectAction" ADD VALUE 'FOLLOWERS_REMOVED';

-- CreateTable
CREATE TABLE "_ProjectFollowers" (
    "A" TEXT NOT NULL,
    "B" TEXT NOT NULL,

    CONSTRAINT "_ProjectFollowers_AB_pkey" PRIMARY KEY ("A","B")
);

-- CreateIndex
CREATE INDEX "_ProjectFollowers_B_index" ON "_ProjectFollowers"("B");

-- AddForeignKey
ALTER TABLE "_ProjectFollowers" ADD CONSTRAINT "_ProjectFollowers_A_fkey" FOREIGN KEY ("A") REFERENCES "Project"("id") ON DELETE CASCADE ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "_ProjectFollowers" ADD CONSTRAINT "_ProjectFollowers_B_fkey" FOREIGN KEY ("B") REFERENCES "User"("id") ON DELETE CASCADE ON UPDATE CASCADE;

-- Backfill: creators
INSERT INTO "_ProjectFollowers" ("A", "B")
SELECT id, "createdById"
FROM "Project"
WHERE "createdById" IS NOT NULL
ON CONFLICT DO NOTHING;

-- Backfill: editors
INSERT INTO "_ProjectFollowers" ("A", "B")
SELECT "A", "B" FROM "_ProjectEditors"
ON CONFLICT DO NOTHING;

-- Backfill: viewers
INSERT INTO "_ProjectFollowers" ("A", "B")
SELECT "A", "B" FROM "_ProjectViewers"
ON CONFLICT DO NOTHING;

-- Backfill: editor departments → users
INSERT INTO "_ProjectFollowers" ("A", "B")
SELECT DISTINCT ed."B", ud."userId"
FROM "_ProjectEditorDepts" ed
JOIN "UserDepartment" ud ON ud."departmentId" = ed."A"
ON CONFLICT DO NOTHING;

-- Backfill: viewer departments → users
INSERT INTO "_ProjectFollowers" ("A", "B")
SELECT DISTINCT vd."B", ud."userId"
FROM "_ProjectViewerDepts" vd
JOIN "UserDepartment" ud ON ud."departmentId" = vd."A"
ON CONFLICT DO NOTHING;

-- DropForeignKey (document permission tables)
ALTER TABLE "ProjectMediaSetting" DROP CONSTRAINT "ProjectMediaSetting_mediaId_fkey";
ALTER TABLE "ProjectMediaSetting" DROP CONSTRAINT "ProjectMediaSetting_projectId_fkey";
ALTER TABLE "RelProjectMediaRole" DROP CONSTRAINT "RelProjectMediaRole_departmentId_fkey";
ALTER TABLE "RelProjectMediaRole" DROP CONSTRAINT "RelProjectMediaRole_mediaId_fkey";
ALTER TABLE "RelProjectMediaRole" DROP CONSTRAINT "RelProjectMediaRole_projectId_fkey";
ALTER TABLE "RelProjectMediaRole" DROP CONSTRAINT "RelProjectMediaRole_userId_fkey";

-- DropForeignKey (permission join tables)
ALTER TABLE "_ProjectEditorDepts" DROP CONSTRAINT "_ProjectEditorDepts_A_fkey";
ALTER TABLE "_ProjectEditorDepts" DROP CONSTRAINT "_ProjectEditorDepts_B_fkey";
ALTER TABLE "_ProjectEditors" DROP CONSTRAINT "_ProjectEditors_A_fkey";
ALTER TABLE "_ProjectEditors" DROP CONSTRAINT "_ProjectEditors_B_fkey";
ALTER TABLE "_ProjectViewerDepts" DROP CONSTRAINT "_ProjectViewerDepts_A_fkey";
ALTER TABLE "_ProjectViewerDepts" DROP CONSTRAINT "_ProjectViewerDepts_B_fkey";
ALTER TABLE "_ProjectViewers" DROP CONSTRAINT "_ProjectViewers_A_fkey";
ALTER TABLE "_ProjectViewers" DROP CONSTRAINT "_ProjectViewers_B_fkey";

-- DropTable (document permission tables)
DROP TABLE "ProjectMediaSetting";
DROP TABLE "RelProjectMediaRole";

-- DropTable (permission join tables)
DROP TABLE "_ProjectEditorDepts";
DROP TABLE "_ProjectEditors";
DROP TABLE "_ProjectViewerDepts";
DROP TABLE "_ProjectViewers";

-- DropEnum
DROP TYPE "ProjectMediaRole";
DROP TYPE "ProjectMediaVisibility";
