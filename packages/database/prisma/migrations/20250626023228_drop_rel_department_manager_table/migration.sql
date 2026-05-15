/*
  Warnings:

  - You are about to drop the column `managedDepartmentId` on the `Employee` table. All the data in the column will be lost.
  - You are about to drop the `RelDepartmentManager` table. If the table is not empty, all the data it contains will be lost.

*/
-- DropForeignKey
ALTER TABLE "Employee" DROP CONSTRAINT "Employee_managedDepartmentId_fkey";

-- DropForeignKey
ALTER TABLE "RelDepartmentManager" DROP CONSTRAINT "RelDepartmentManager_departmentId_fkey";

-- DropForeignKey
ALTER TABLE "RelDepartmentManager" DROP CONSTRAINT "RelDepartmentManager_employeeId_fkey";

-- AlterTable
ALTER TABLE "Employee" DROP COLUMN "managedDepartmentId";

-- DropTable
DROP TABLE "RelDepartmentManager";

-- CreateTable
CREATE TABLE "_DepartmentManagers" (
    "A" TEXT NOT NULL,
    "B" TEXT NOT NULL,

    CONSTRAINT "_DepartmentManagers_AB_pkey" PRIMARY KEY ("A","B")
);

-- CreateIndex
CREATE INDEX "_DepartmentManagers_B_index" ON "_DepartmentManagers"("B");

-- AddForeignKey
ALTER TABLE "_DepartmentManagers" ADD CONSTRAINT "_DepartmentManagers_A_fkey" FOREIGN KEY ("A") REFERENCES "Department"("id") ON DELETE CASCADE ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "_DepartmentManagers" ADD CONSTRAINT "_DepartmentManagers_B_fkey" FOREIGN KEY ("B") REFERENCES "Employee"("id") ON DELETE CASCADE ON UPDATE CASCADE;
