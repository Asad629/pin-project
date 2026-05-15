-- Clean up orphaned equipmentId references before adding the foreign key
UPDATE "PinRecurrence" SET "equipmentId" = NULL WHERE "equipmentId" IS NOT NULL AND "equipmentId" NOT IN (SELECT "id" FROM "Equipment");

-- AddForeignKey
ALTER TABLE "PinRecurrence" ADD CONSTRAINT "PinRecurrence_equipmentId_fkey" FOREIGN KEY ("equipmentId") REFERENCES "Equipment"("id") ON DELETE SET NULL ON UPDATE CASCADE;
