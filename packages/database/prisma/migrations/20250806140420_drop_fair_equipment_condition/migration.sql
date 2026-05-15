/*
  Warnings:

  - The values [FAIR] on the enum `EquipmentCondition` will be removed. If these variants are still used in the database, this will fail.

*/
-- AlterEnum
BEGIN;
CREATE TYPE "EquipmentCondition_new" AS ENUM ('EXCELLENT', 'GOOD', 'POOR', 'OUT_OF_SERVICE');
ALTER TABLE "Equipment" ALTER COLUMN "condition" DROP DEFAULT;
ALTER TABLE "Equipment" ALTER COLUMN "condition" TYPE "EquipmentCondition_new" USING ("condition"::text::"EquipmentCondition_new");
ALTER TYPE "EquipmentCondition" RENAME TO "EquipmentCondition_old";
ALTER TYPE "EquipmentCondition_new" RENAME TO "EquipmentCondition";
DROP TYPE "EquipmentCondition_old";
ALTER TABLE "Equipment" ALTER COLUMN "condition" SET DEFAULT 'GOOD';
COMMIT;
