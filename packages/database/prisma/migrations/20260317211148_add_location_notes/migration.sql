-- AlterTable
ALTER TABLE "Note" ADD COLUMN     "locationId" TEXT;

-- CreateIndex
CREATE INDEX "Note_locationId_idx" ON "Note"("locationId");

-- AddForeignKey
ALTER TABLE "Note" ADD CONSTRAINT "Note_locationId_fkey" FOREIGN KEY ("locationId") REFERENCES "Locations"("id") ON DELETE SET NULL ON UPDATE CASCADE;
