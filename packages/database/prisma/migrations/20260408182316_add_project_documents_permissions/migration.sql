-- CreateEnum (safe)
DO $$
BEGIN
  IF NOT EXISTS (
    SELECT 1 FROM pg_type WHERE typname = 'ProjectMediaRole'
  ) THEN
    CREATE TYPE "ProjectMediaRole" AS ENUM ('Owner', 'Viewer');
  END IF;
END $$;

-- CreateTable (safe)
CREATE TABLE IF NOT EXISTS "RelProjectMediaRole" (
    "id" TEXT NOT NULL,
    "projectId" TEXT NOT NULL,
    "userId" TEXT,
    "departmentId" TEXT,
    "mediaId" TEXT NOT NULL,
    "role" "ProjectMediaRole" NOT NULL,
    CONSTRAINT "RelProjectMediaRole_pkey" PRIMARY KEY ("id")
);

-- Indexes
CREATE INDEX IF NOT EXISTS "RelProjectMediaRole_projectId_idx"
ON "RelProjectMediaRole"("projectId");

CREATE INDEX IF NOT EXISTS "RelProjectMediaRole_mediaId_idx"
ON "RelProjectMediaRole"("mediaId");

CREATE INDEX IF NOT EXISTS "RelProjectMediaRole_mediaId_userId_idx"
ON "RelProjectMediaRole"("mediaId", "userId");

CREATE INDEX IF NOT EXISTS "RelProjectMediaRole_mediaId_departmentId_idx"
ON "RelProjectMediaRole"("mediaId", "departmentId");

-- Unique indexes
CREATE UNIQUE INDEX IF NOT EXISTS "RelProjectMediaRole_userId_mediaId_key"
ON "RelProjectMediaRole"("userId", "mediaId");

CREATE UNIQUE INDEX IF NOT EXISTS "RelProjectMediaRole_departmentId_mediaId_key"
ON "RelProjectMediaRole"("departmentId", "mediaId");

-- Project FK
DO $$
BEGIN
  IF NOT EXISTS (
    SELECT 1 FROM pg_constraint WHERE conname = 'RelProjectMediaRole_projectId_fkey'
  ) THEN
    ALTER TABLE "RelProjectMediaRole"
    ADD CONSTRAINT "RelProjectMediaRole_projectId_fkey"
    FOREIGN KEY ("projectId") REFERENCES "Project"("id")
    ON DELETE RESTRICT ON UPDATE CASCADE;
  END IF;
END $$;

-- User FK
DO $$
BEGIN
  IF NOT EXISTS (
    SELECT 1 FROM pg_constraint WHERE conname = 'RelProjectMediaRole_userId_fkey'
  ) THEN
    ALTER TABLE "RelProjectMediaRole"
    ADD CONSTRAINT "RelProjectMediaRole_userId_fkey"
    FOREIGN KEY ("userId") REFERENCES "User"("id")
    ON DELETE SET NULL ON UPDATE CASCADE;
  END IF;
END $$;

-- Department FK
DO $$
BEGIN
  IF NOT EXISTS (
    SELECT 1 FROM pg_constraint WHERE conname = 'RelProjectMediaRole_departmentId_fkey'
  ) THEN
    ALTER TABLE "RelProjectMediaRole"
    ADD CONSTRAINT "RelProjectMediaRole_departmentId_fkey"
    FOREIGN KEY ("departmentId") REFERENCES "Department"("id")
    ON DELETE SET NULL ON UPDATE CASCADE;
  END IF;
END $$;

-- Media FK
DO $$
BEGIN
  IF NOT EXISTS (
    SELECT 1 FROM pg_constraint WHERE conname = 'RelProjectMediaRole_mediaId_fkey'
  ) THEN
    ALTER TABLE "RelProjectMediaRole"
    ADD CONSTRAINT "RelProjectMediaRole_mediaId_fkey"
    FOREIGN KEY ("mediaId") REFERENCES "Media"("id")
    ON DELETE RESTRICT ON UPDATE CASCADE;
  END IF;
END $$;
