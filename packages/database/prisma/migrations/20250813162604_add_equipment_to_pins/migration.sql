-- CreateTable
CREATE TABLE "_IncidentEquipment" (
    "A" TEXT NOT NULL,
    "B" TEXT NOT NULL,

    CONSTRAINT "_IncidentEquipment_AB_pkey" PRIMARY KEY ("A","B")
);

-- CreateIndex
CREATE INDEX "_IncidentEquipment_B_index" ON "_IncidentEquipment"("B");

-- AddForeignKey
ALTER TABLE "_IncidentEquipment" ADD CONSTRAINT "_IncidentEquipment_A_fkey" FOREIGN KEY ("A") REFERENCES "Equipment"("id") ON DELETE CASCADE ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "_IncidentEquipment" ADD CONSTRAINT "_IncidentEquipment_B_fkey" FOREIGN KEY ("B") REFERENCES "Incident"("id") ON DELETE CASCADE ON UPDATE CASCADE;
