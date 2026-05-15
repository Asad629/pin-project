/*
  Warnings:

  - You are about to drop the `CompletionNoteAndImages` table. If the table is not empty, all the data it contains will be lost.

*/
-- DropForeignKey
ALTER TABLE "CompletionNoteAndImages" DROP CONSTRAINT "CompletionNoteAndImages_employeeId_fkey";

-- DropForeignKey
ALTER TABLE "CompletionNoteAndImages" DROP CONSTRAINT "CompletionNoteAndImages_incidentId_fkey";

-- DropTable
DROP TABLE "CompletionNoteAndImages";
