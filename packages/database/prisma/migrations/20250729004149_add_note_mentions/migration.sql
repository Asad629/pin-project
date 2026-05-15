-- AlterEnum
ALTER TYPE "NotificationType" ADD VALUE 'NOTE_MENTIONED';

-- CreateTable
CREATE TABLE "NoteMention" (
    "id" TEXT NOT NULL,
    "noteId" TEXT NOT NULL,
    "mentionedId" TEXT NOT NULL,
    "createdAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,

    CONSTRAINT "NoteMention_pkey" PRIMARY KEY ("id")
);

-- CreateIndex
CREATE INDEX "NoteMention_mentionedId_idx" ON "NoteMention"("mentionedId");

-- CreateIndex
CREATE INDEX "NoteMention_noteId_idx" ON "NoteMention"("noteId");

-- CreateIndex
CREATE UNIQUE INDEX "NoteMention_noteId_mentionedId_key" ON "NoteMention"("noteId", "mentionedId");

-- AddForeignKey
ALTER TABLE "NoteMention" ADD CONSTRAINT "NoteMention_noteId_fkey" FOREIGN KEY ("noteId") REFERENCES "Note"("id") ON DELETE CASCADE ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "NoteMention" ADD CONSTRAINT "NoteMention_mentionedId_fkey" FOREIGN KEY ("mentionedId") REFERENCES "Employee"("id") ON DELETE RESTRICT ON UPDATE CASCADE;
