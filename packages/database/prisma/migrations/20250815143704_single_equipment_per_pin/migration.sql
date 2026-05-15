/*
  Warnings:

  - You are about to drop the `_IncidentEquipment` table. If the table is not empty, all the data it contains will be lost.

*/
-- DropForeignKey
ALTER TABLE "_IncidentEquipment" DROP CONSTRAINT "_IncidentEquipment_A_fkey";

-- DropForeignKey
ALTER TABLE "_IncidentEquipment" DROP CONSTRAINT "_IncidentEquipment_B_fkey";

-- AlterTable
ALTER TABLE "Incident" ADD COLUMN     "equipmentId" TEXT;

-- DropTable
DROP TABLE "_IncidentEquipment";

-- CreateIndex
CREATE INDEX "Incident_equipmentId_idx" ON "Incident"("equipmentId");

-- AddForeignKey
ALTER TABLE "Incident" ADD CONSTRAINT "Incident_equipmentId_fkey" FOREIGN KEY ("equipmentId") REFERENCES "Equipment"("id") ON DELETE SET NULL ON UPDATE CASCADE;
