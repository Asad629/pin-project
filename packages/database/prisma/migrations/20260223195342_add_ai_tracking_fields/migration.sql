-- AlterTable
ALTER TABLE "Pin" ADD COLUMN     "aiAssisted" BOOLEAN NOT NULL DEFAULT false,
ADD COLUMN     "aiModel" TEXT;
