-- CreateTable
CREATE TABLE "_DepartmentToEquipment" (
    "A" TEXT NOT NULL,
    "B" TEXT NOT NULL,

    CONSTRAINT "_DepartmentToEquipment_AB_pkey" PRIMARY KEY ("A","B")
);

-- CreateIndex
CREATE INDEX "_DepartmentToEquipment_B_index" ON "_DepartmentToEquipment"("B");

-- AddForeignKey
ALTER TABLE "_DepartmentToEquipment" ADD CONSTRAINT "_DepartmentToEquipment_A_fkey" FOREIGN KEY ("A") REFERENCES "Department"("id") ON DELETE CASCADE ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "_DepartmentToEquipment" ADD CONSTRAINT "_DepartmentToEquipment_B_fkey" FOREIGN KEY ("B") REFERENCES "Equipment"("id") ON DELETE CASCADE ON UPDATE CASCADE;

-- Backfill from existing single-FK column
INSERT INTO "_DepartmentToEquipment" ("A", "B")
SELECT "departmentId", "id" FROM "Equipment" WHERE "departmentId" IS NOT NULL
ON CONFLICT DO NOTHING;

-- DropForeignKey
ALTER TABLE "Equipment" DROP CONSTRAINT IF EXISTS "Equipment_departmentId_fkey";

-- DropIndex
DROP INDEX IF EXISTS "Equipment_departmentId_idx";

-- AlterTable
ALTER TABLE "Equipment" DROP COLUMN "departmentId";
