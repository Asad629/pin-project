-- AlterEnum
ALTER TYPE "CreationPlatform" ADD VALUE 'QR_CODE';

-- AlterTable
ALTER TABLE "Pin" ADD COLUMN     "externalReporterEmail" TEXT,
ADD COLUMN     "externalReporterName" TEXT;
