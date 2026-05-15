-- CreateTable (safe)
CREATE TABLE IF NOT EXISTS "RelProjectDepartment" (
    "id" TEXT NOT NULL,
    "projectId" TEXT NOT NULL,
    "departmentId" TEXT NOT NULL,
    "addedByUserId" TEXT,
    "addedAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "source" "Source" NOT NULL DEFAULT 'USER',
    "role" "ProjectRole" NOT NULL,
    "tenantId" TEXT NOT NULL,
    CONSTRAINT "RelProjectDepartment_pkey" PRIMARY KEY ("id")
);

-- Index
CREATE INDEX IF NOT EXISTS "RelProjectDepartment_tenantId_idx"
ON "RelProjectDepartment"("tenantId");

-- Unique constraint
CREATE UNIQUE INDEX IF NOT EXISTS "RelProjectDepartment_projectId_departmentId_key"
ON "RelProjectDepartment"("projectId", "departmentId");

-- Project FK
DO $$
BEGIN
  IF NOT EXISTS (
    SELECT 1 FROM pg_constraint WHERE conname = 'RelProjectDepartment_projectId_fkey'
  ) THEN
    ALTER TABLE "RelProjectDepartment"
    ADD CONSTRAINT "RelProjectDepartment_projectId_fkey"
    FOREIGN KEY ("projectId") REFERENCES "Project"("id")
    ON DELETE RESTRICT ON UPDATE CASCADE;
  END IF;
END $$;

-- Department FK
DO $$
BEGIN
  IF NOT EXISTS (
    SELECT 1 FROM pg_constraint WHERE conname = 'RelProjectDepartment_departmentId_fkey'
  ) THEN
    ALTER TABLE "RelProjectDepartment"
    ADD CONSTRAINT "RelProjectDepartment_departmentId_fkey"
    FOREIGN KEY ("departmentId") REFERENCES "Department"("id")
    ON DELETE RESTRICT ON UPDATE CASCADE;
  END IF;
END $$;

-- AddedByUser FK
DO $$
BEGIN
  IF NOT EXISTS (
    SELECT 1 FROM pg_constraint WHERE conname = 'RelProjectDepartment_addedByUserId_fkey'
  ) THEN
    ALTER TABLE "RelProjectDepartment"
    ADD CONSTRAINT "RelProjectDepartment_addedByUserId_fkey"
    FOREIGN KEY ("addedByUserId") REFERENCES "User"("id")
    ON DELETE SET NULL ON UPDATE CASCADE;
  END IF;
END $$;

-- Tenant FK
DO $$
BEGIN
  IF NOT EXISTS (
    SELECT 1 FROM pg_constraint WHERE conname = 'RelProjectDepartment_tenantId_fkey'
  ) THEN
    ALTER TABLE "RelProjectDepartment"
    ADD CONSTRAINT "RelProjectDepartment_tenantId_fkey"
    FOREIGN KEY ("tenantId") REFERENCES "Tenant"("id")
    ON DELETE RESTRICT ON UPDATE CASCADE;
  END IF;
END $$;
