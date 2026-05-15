-- AlterEnum with data migration
BEGIN;

CREATE TYPE "NotificationType_new" AS ENUM ('PIN_ASSIGNED_TO_INDIVIDUAL', 'PIN_ASSIGNED_TO_DEPARTMENT', 'PIN_REASSIGNED_TO_INDIVIDUAL', 'PIN_REASSIGNED_TO_DEPARTMENT', 'PIN_UNASSIGNED', 'PIN_RESOLVED', 'PIN_STATUS_CHANGED', 'NOTE_ADDED', 'PIN_OVERDUE', 'FOLLOWER_ADDED', 'NOTE_MENTIONED', 'RECURRING_PIN_CREATED');

ALTER TABLE "Notification" ALTER COLUMN "type" TYPE "NotificationType_new" USING (
  CASE "type"::text
    WHEN 'PIN_ASSIGNED' THEN 'PIN_ASSIGNED_TO_INDIVIDUAL'::"NotificationType_new"
    WHEN 'PIN_REASSIGNED_FOLLOWERS' THEN 'PIN_REASSIGNED_TO_INDIVIDUAL'::"NotificationType_new"
    ELSE "type"::text::"NotificationType_new"
  END
);

ALTER TYPE "NotificationType" RENAME TO "NotificationType_old";
ALTER TYPE "NotificationType_new" RENAME TO "NotificationType";
DROP TYPE "public"."NotificationType_old";

COMMIT;
