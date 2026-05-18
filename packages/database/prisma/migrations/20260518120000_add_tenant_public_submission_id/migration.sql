-- Add unguessable public submission identifiers for QR/request URLs.
ALTER TABLE "Tenant" ADD COLUMN "publicSubmissionId" TEXT;

UPDATE "Tenant"
SET "publicSubmissionId" = gen_random_uuid()::text
WHERE "publicSubmissionId" IS NULL;

ALTER TABLE "Tenant" ALTER COLUMN "publicSubmissionId" SET NOT NULL;

CREATE UNIQUE INDEX "Tenant_publicSubmissionId_key" ON "Tenant"("publicSubmissionId");
