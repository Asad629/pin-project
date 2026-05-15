/*
  Warnings:

  - The values [ASSIGNED_PIN,ASSIGNED_USER] on the enum `ProjectAction` will be removed. If these variants are still used in the database, this will fail.

*/
-- AlterEnum
BEGIN;
CREATE TYPE "ProjectAction_new" AS ENUM ('CREATED', 'EDITED', 'DELETED', 'COMPLETE', 'ADDED_CATEGORY', 'REMOVED_CATEGORY', 'ADDED_PIN', 'REMOVED_PIN', 'ADDED_USER', 'REMOVED_USER');
ALTER TABLE "ProjectLog" ALTER COLUMN "action" TYPE "ProjectAction_new" USING ("action"::text::"ProjectAction_new");
ALTER TYPE "ProjectAction" RENAME TO "ProjectAction_old";
ALTER TYPE "ProjectAction_new" RENAME TO "ProjectAction";
DROP TYPE "public"."ProjectAction_old";
COMMIT;
