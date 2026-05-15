-- CreateTable
CREATE TABLE "_ProjectMedia" (
    "A" TEXT NOT NULL,
    "B" TEXT NOT NULL,

    CONSTRAINT "_ProjectMedia_AB_pkey" PRIMARY KEY ("A","B")
);

-- CreateIndex
CREATE INDEX "_ProjectMedia_B_index" ON "_ProjectMedia"("B");

-- AddForeignKey
ALTER TABLE "_ProjectMedia" ADD CONSTRAINT "_ProjectMedia_A_fkey" FOREIGN KEY ("A") REFERENCES "Media"("id") ON DELETE CASCADE ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "_ProjectMedia" ADD CONSTRAINT "_ProjectMedia_B_fkey" FOREIGN KEY ("B") REFERENCES "Project"("id") ON DELETE CASCADE ON UPDATE CASCADE;
