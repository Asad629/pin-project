/*
  Warnings:

  - The primary key for the `RelProjectEmployee` table will be changed. If it partially fails, the table could be left without primary key constraint.
  - The primary key for the `RelProjectPin` table will be changed. If it partially fails, the table could be left without primary key constraint.
  - You are about to drop the column `categoryId` on the `RelProjectPin` table. All the data in the column will be lost.
  - You are about to drop the `ProjectCategory` table. If the table is not empty, all the data it contains will be lost.
  - The required column `id` was added to the `RelProjectEmployee` table with a prisma-level default value. This is not possible if the table is not empty. Please add this column as optional, then populate it before making it required.
  - The required column `id` was added to the `RelProjectPin` table with a prisma-level default value. This is not possible if the table is not empty. Please add this column as optional, then populate it before making it required.

*/
-- DropForeignKey
ALTER TABLE "ProjectCategory" DROP CONSTRAINT "ProjectCategory_tenantId_fkey";

-- DropForeignKey
ALTER TABLE "RelProjectPin" DROP CONSTRAINT "RelProjectPin_categoryId_fkey";

-- DropIndex
DROP INDEX "RelProjectPin_categoryId_idx";

-- AlterTable
ALTER TABLE "RelProjectEmployee" DROP CONSTRAINT "RelProjectEmployee_pkey",
ADD COLUMN     "id" TEXT NOT NULL,
ADD CONSTRAINT "RelProjectEmployee_pkey" PRIMARY KEY ("id");

-- AlterTable
ALTER TABLE "RelProjectPin" DROP CONSTRAINT "RelProjectPin_pkey",
DROP COLUMN "categoryId",
ADD COLUMN     "id" TEXT NOT NULL,
ADD CONSTRAINT "RelProjectPin_pkey" PRIMARY KEY ("id");

-- DropTable
DROP TABLE "ProjectCategory";

-- CreateTable
CREATE TABLE "ProjectPinCategory" (
    "id" TEXT NOT NULL,
    "name" TEXT NOT NULL,
    "createdAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "updatedAt" TIMESTAMP(3) NOT NULL,
    "tenantId" TEXT NOT NULL,

    CONSTRAINT "ProjectPinCategory_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "RelProjectPinCategory" (
    "id" TEXT NOT NULL,
    "relProjectPinId" TEXT NOT NULL,
    "categoryId" TEXT NOT NULL,

    CONSTRAINT "RelProjectPinCategory_pkey" PRIMARY KEY ("id")
);

-- CreateIndex
CREATE UNIQUE INDEX "ProjectPinCategory_name_key" ON "ProjectPinCategory"("name");

-- CreateIndex
CREATE INDEX "ProjectPinCategory_tenantId_idx" ON "ProjectPinCategory"("tenantId");

-- CreateIndex
CREATE INDEX "RelProjectPinCategory_categoryId_idx" ON "RelProjectPinCategory"("categoryId");

-- CreateIndex
CREATE UNIQUE INDEX "RelProjectPinCategory_relProjectPinId_categoryId_key" ON "RelProjectPinCategory"("relProjectPinId", "categoryId");

-- AddForeignKey
ALTER TABLE "ProjectPinCategory" ADD CONSTRAINT "ProjectPinCategory_tenantId_fkey" FOREIGN KEY ("tenantId") REFERENCES "Tenant"("id") ON DELETE RESTRICT ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "RelProjectPinCategory" ADD CONSTRAINT "RelProjectPinCategory_relProjectPinId_fkey" FOREIGN KEY ("relProjectPinId") REFERENCES "RelProjectPin"("id") ON DELETE RESTRICT ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "RelProjectPinCategory" ADD CONSTRAINT "RelProjectPinCategory_categoryId_fkey" FOREIGN KEY ("categoryId") REFERENCES "ProjectPinCategory"("id") ON DELETE RESTRICT ON UPDATE CASCADE;
