-- AlterTable
ALTER TABLE "Role" ADD COLUMN "defaultOwnership" TEXT NOT NULL DEFAULT 'assigned';

-- Backfill: roles with ALL scope default to "team", others stay "assigned"
UPDATE "Role" SET "defaultOwnership" = 'team' WHERE "scope" = 'ALL';
