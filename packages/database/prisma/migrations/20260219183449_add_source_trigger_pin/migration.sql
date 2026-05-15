-- CreateEnum
CREATE TYPE "PinTrigger" AS ENUM ('RECURRING_SCHEDULE', 'LOW_INVENTORY');

-- DropForeignKey
ALTER TABLE "Incident" DROP CONSTRAINT "Incident_reportedById_fkey";

-- DropForeignKey
ALTER TABLE "Pin" DROP CONSTRAINT "Pin_reportedById_fkey";

-- AlterTable
ALTER TABLE "Incident" ADD COLUMN     "source" "Source" NOT NULL DEFAULT 'USER',
ADD COLUMN     "triggerReason" "PinTrigger",
ALTER COLUMN "reportedById" DROP NOT NULL;

-- AlterTable
ALTER TABLE "Pin" ADD COLUMN     "source" "Source" NOT NULL DEFAULT 'USER',
ADD COLUMN     "triggerReason" "PinTrigger",
ALTER COLUMN "reportedById" DROP NOT NULL;

-- AddForeignKey
ALTER TABLE "Pin" ADD CONSTRAINT "Pin_reportedById_fkey" FOREIGN KEY ("reportedById") REFERENCES "Employee"("id") ON DELETE SET NULL ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "Incident" ADD CONSTRAINT "Incident_reportedById_fkey" FOREIGN KEY ("reportedById") REFERENCES "Employee"("id") ON DELETE SET NULL ON UPDATE CASCADE;
