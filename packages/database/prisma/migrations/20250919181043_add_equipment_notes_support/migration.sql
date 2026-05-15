-- DropForeignKey
ALTER TABLE "Note" DROP CONSTRAINT "Note_incidentId_fkey";

-- DropIndex
DROP INDEX "Note_incidentId_employeeId_id_key";

-- AlterTable
ALTER TABLE "Note" ADD COLUMN     "equipmentId" TEXT,
ALTER COLUMN "incidentId" DROP NOT NULL;

-- CreateIndex
CREATE INDEX "Note_equipmentId_idx" ON "Note"("equipmentId");

-- CreateIndex
CREATE INDEX "Note_incidentId_idx" ON "Note"("incidentId");

-- CreateIndex
CREATE INDEX "Note_employeeId_idx" ON "Note"("employeeId");

-- AddForeignKey
ALTER TABLE "Note" ADD CONSTRAINT "Note_incidentId_fkey" FOREIGN KEY ("incidentId") REFERENCES "Incident"("id") ON DELETE SET NULL ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "Note" ADD CONSTRAINT "Note_equipmentId_fkey" FOREIGN KEY ("equipmentId") REFERENCES "Equipment"("id") ON DELETE SET NULL ON UPDATE CASCADE;
