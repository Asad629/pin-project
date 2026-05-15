/*
  Warnings:

  - The values [EN_ROUTE] on the enum `IncidentStatus` will be removed. If these variants are still used in the database, this will fail.

*/
-- AlterEnum
BEGIN;
CREATE TYPE "IncidentStatus_new" AS ENUM ('OPEN', 'DISPATCHED', 'ON_SCENE', 'CLEARED', 'CLOSED');
ALTER TABLE "public"."Incident" ALTER COLUMN "status" DROP DEFAULT;
ALTER TABLE "Incident" ALTER COLUMN "status" TYPE "IncidentStatus_new" USING ("status"::text::"IncidentStatus_new");
ALTER TABLE "IncidentLog" ALTER COLUMN "oldStatus" TYPE "IncidentStatus_new" USING ("oldStatus"::text::"IncidentStatus_new");
ALTER TABLE "IncidentLog" ALTER COLUMN "newStatus" TYPE "IncidentStatus_new" USING ("newStatus"::text::"IncidentStatus_new");
ALTER TYPE "IncidentStatus" RENAME TO "IncidentStatus_old";
ALTER TYPE "IncidentStatus_new" RENAME TO "IncidentStatus";
DROP TYPE "public"."IncidentStatus_old";
ALTER TABLE "Incident" ALTER COLUMN "status" SET DEFAULT 'OPEN';
COMMIT;
