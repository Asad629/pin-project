-- CreateEnum
DO $$
BEGIN
  IF NOT EXISTS (
    SELECT 1 FROM pg_type WHERE typname = 'ProjectMediaVisibility'
  ) THEN
    CREATE TYPE "ProjectMediaVisibility" AS ENUM ('all', 'me', 'specific');
  END IF;
END $$;

-- CreateTable
CREATE TABLE IF NOT EXISTS "ProjectMediaSetting" (
    "id" TEXT NOT NULL,
    "projectId" TEXT NOT NULL,
    "mediaId" TEXT NOT NULL,
    "visibility" "ProjectMediaVisibility" NOT NULL DEFAULT 'all',
    "createdAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "updatedAt" TIMESTAMP(3) NOT NULL,

    CONSTRAINT "ProjectMediaSetting_pkey" PRIMARY KEY ("id")
);

-- CreateIndex
CREATE INDEX IF NOT EXISTS "ProjectMediaSetting_projectId_idx"
ON "ProjectMediaSetting"("projectId");

CREATE INDEX IF NOT EXISTS "ProjectMediaSetting_mediaId_idx"
ON "ProjectMediaSetting"("mediaId");

CREATE UNIQUE INDEX IF NOT EXISTS "ProjectMediaSetting_projectId_mediaId_key"
ON "ProjectMediaSetting"("projectId", "mediaId");

-- AddForeignKey
DO $$
BEGIN
  IF NOT EXISTS (
    SELECT 1 FROM pg_constraint WHERE conname = 'ProjectMediaSetting_projectId_fkey'
  ) THEN
    ALTER TABLE "ProjectMediaSetting"
    ADD CONSTRAINT "ProjectMediaSetting_projectId_fkey"
    FOREIGN KEY ("projectId") REFERENCES "Project"("id")
    ON DELETE CASCADE ON UPDATE CASCADE;
  END IF;
END $$;

DO $$
BEGIN
  IF NOT EXISTS (
    SELECT 1 FROM pg_constraint WHERE conname = 'ProjectMediaSetting_mediaId_fkey'
  ) THEN
    ALTER TABLE "ProjectMediaSetting"
    ADD CONSTRAINT "ProjectMediaSetting_mediaId_fkey"
    FOREIGN KEY ("mediaId") REFERENCES "Media"("id")
    ON DELETE CASCADE ON UPDATE CASCADE;
  END IF;
END $$;

-- Backfill per-project media visibility from existing project-media attachments.
INSERT INTO "ProjectMediaSetting" ("id", "projectId", "mediaId", "visibility", "createdAt", "updatedAt")
SELECT
  pm."B" || ':' || pm."A",
  pm."B" AS "projectId",
  pm."A" AS "mediaId",
  CASE
    WHEN m."visibility" IN ('all', 'me', 'specific') THEN m."visibility"::"ProjectMediaVisibility"
    ELSE 'all'::"ProjectMediaVisibility"
  END AS "visibility",
  CURRENT_TIMESTAMP,
  CURRENT_TIMESTAMP
FROM "_ProjectMedia" pm
JOIN "Media" m ON m."id" = pm."A"
ON CONFLICT ("projectId", "mediaId") DO NOTHING;

-- Replace global unique constraints with project-scoped unique constraints.
DROP INDEX IF EXISTS "RelProjectMediaRole_userId_mediaId_key";
DROP INDEX IF EXISTS "RelProjectMediaRole_departmentId_mediaId_key";

CREATE UNIQUE INDEX IF NOT EXISTS "RelProjectMediaRole_projectId_userId_mediaId_key"
ON "RelProjectMediaRole"("projectId", "userId", "mediaId");

CREATE UNIQUE INDEX IF NOT EXISTS "RelProjectMediaRole_projectId_departmentId_mediaId_key"
ON "RelProjectMediaRole"("projectId", "departmentId", "mediaId");

CREATE INDEX IF NOT EXISTS "RelProjectMediaRole_projectId_mediaId_idx"
ON "RelProjectMediaRole"("projectId", "mediaId");
