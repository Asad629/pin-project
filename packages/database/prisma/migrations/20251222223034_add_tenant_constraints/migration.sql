/*
  Warnings:

  - A unique constraint covering the columns `[name,tenantId]` on the table `Department` will be added. If there are existing duplicate values, this will fail.
  - A unique constraint covering the columns `[name,tenantId]` on the table `EquipmentType` will be added. If there are existing duplicate values, this will fail.
  - A unique constraint covering the columns `[name,tenantId]` on the table `Manufacturer` will be added. If there are existing duplicate values, this will fail.
  - Made the column `tenantId` on table `Department` required. This step will fail if there are existing NULL values in that column.
  - Made the column `tenantId` on table `Employee` required. This step will fail if there are existing NULL values in that column.
  - Made the column `tenantId` on table `EquipmentType` required. This step will fail if there are existing NULL values in that column.
  - Made the column `tenantId` on table `Manufacturer` required. This step will fail if there are existing NULL values in that column.

*/
-- DropForeignKey
ALTER TABLE "Department" DROP CONSTRAINT "Department_tenantId_fkey";

-- DropForeignKey
ALTER TABLE "Employee" DROP CONSTRAINT "Employee_tenantId_fkey";

-- DropForeignKey
ALTER TABLE "EquipmentType" DROP CONSTRAINT "EquipmentType_tenantId_fkey";

-- DropForeignKey
ALTER TABLE "Manufacturer" DROP CONSTRAINT "Manufacturer_tenantId_fkey";

-- AlterTable
ALTER TABLE "Department" ALTER COLUMN "tenantId" SET NOT NULL;

-- AlterTable
ALTER TABLE "Employee" ALTER COLUMN "tenantId" SET NOT NULL;

-- AlterTable
ALTER TABLE "EquipmentType" ALTER COLUMN "tenantId" SET NOT NULL;

-- AlterTable
ALTER TABLE "Manufacturer" ALTER COLUMN "tenantId" SET NOT NULL;

-- CreateIndex
CREATE UNIQUE INDEX "Department_name_tenantId_key" ON "Department"("name", "tenantId");

-- CreateIndex
CREATE UNIQUE INDEX "EquipmentType_name_tenantId_key" ON "EquipmentType"("name", "tenantId");

-- CreateIndex
CREATE UNIQUE INDEX "Manufacturer_name_tenantId_key" ON "Manufacturer"("name", "tenantId");

-- AddForeignKey
ALTER TABLE "Employee" ADD CONSTRAINT "Employee_tenantId_fkey" FOREIGN KEY ("tenantId") REFERENCES "Tenant"("id") ON DELETE RESTRICT ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "Department" ADD CONSTRAINT "Department_tenantId_fkey" FOREIGN KEY ("tenantId") REFERENCES "Tenant"("id") ON DELETE RESTRICT ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "EquipmentType" ADD CONSTRAINT "EquipmentType_tenantId_fkey" FOREIGN KEY ("tenantId") REFERENCES "Tenant"("id") ON DELETE RESTRICT ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "Manufacturer" ADD CONSTRAINT "Manufacturer_tenantId_fkey" FOREIGN KEY ("tenantId") REFERENCES "Tenant"("id") ON DELETE RESTRICT ON UPDATE CASCADE;
