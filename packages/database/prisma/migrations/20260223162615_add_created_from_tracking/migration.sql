-- CreateEnum
CREATE TYPE "CreatedFrom" AS ENUM ('WEB', 'MOBILE');

-- AlterTable
ALTER TABLE "Incident" ADD COLUMN     "createdFrom" "CreatedFrom" NOT NULL DEFAULT 'MOBILE';

-- AlterTable
ALTER TABLE "Pin" ADD COLUMN     "createdFrom" "CreatedFrom" NOT NULL DEFAULT 'MOBILE';
