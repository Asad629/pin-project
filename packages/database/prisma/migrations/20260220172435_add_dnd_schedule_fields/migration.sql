-- AlterTable
ALTER TABLE "Employee" ADD COLUMN     "dndScheduleDays" INTEGER[] DEFAULT ARRAY[]::INTEGER[],
ADD COLUMN     "dndScheduleEnabled" BOOLEAN NOT NULL DEFAULT false,
ADD COLUMN     "dndScheduleEnd" TEXT,
ADD COLUMN     "dndScheduleStart" TEXT;
