/*
  Warnings:

  - You are about to drop the `NoteRead` table. If the table is not empty, all the data it contains will be lost.

*/
-- DropForeignKey
ALTER TABLE "NoteRead" DROP CONSTRAINT "NoteRead_employeeId_fkey";

-- DropForeignKey
ALTER TABLE "NoteRead" DROP CONSTRAINT "NoteRead_noteId_fkey";

-- DropTable
DROP TABLE "NoteRead";

-- CreateTable
CREATE TABLE "NoteView" (
    "noteId" TEXT NOT NULL,
    "employeeId" TEXT NOT NULL,
    "viewedAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,

    CONSTRAINT "NoteView_pkey" PRIMARY KEY ("noteId","employeeId")
);

-- CreateTable
CREATE TABLE "NoteFlag" (
    "noteId" TEXT NOT NULL,
    "employeeId" TEXT NOT NULL,
    "flaggedAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,

    CONSTRAINT "NoteFlag_pkey" PRIMARY KEY ("noteId","employeeId")
);

-- CreateIndex
CREATE INDEX "NoteView_noteId_idx" ON "NoteView"("noteId");

-- CreateIndex
CREATE INDEX "NoteView_employeeId_idx" ON "NoteView"("employeeId");

-- CreateIndex
CREATE INDEX "NoteFlag_employeeId_idx" ON "NoteFlag"("employeeId");

-- CreateIndex
CREATE INDEX "NoteFlag_noteId_idx" ON "NoteFlag"("noteId");

-- AddForeignKey
ALTER TABLE "NoteView" ADD CONSTRAINT "NoteView_employeeId_fkey" FOREIGN KEY ("employeeId") REFERENCES "Employee"("id") ON DELETE CASCADE ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "NoteView" ADD CONSTRAINT "NoteView_noteId_fkey" FOREIGN KEY ("noteId") REFERENCES "Note"("id") ON DELETE CASCADE ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "NoteFlag" ADD CONSTRAINT "NoteFlag_employeeId_fkey" FOREIGN KEY ("employeeId") REFERENCES "Employee"("id") ON DELETE CASCADE ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "NoteFlag" ADD CONSTRAINT "NoteFlag_noteId_fkey" FOREIGN KEY ("noteId") REFERENCES "Note"("id") ON DELETE CASCADE ON UPDATE CASCADE;
