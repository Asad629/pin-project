-- AlterEnum
ALTER TYPE "NotificationType" ADD VALUE 'PIN_REASSIGNED_FOR_FOLLOWERS';

-- AlterTable
ALTER TABLE "InventoryLog" ALTER COLUMN "inventoryId" DROP NOT NULL;
