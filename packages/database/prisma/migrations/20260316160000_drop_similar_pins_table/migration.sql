-- DropForeignKey
ALTER TABLE "SimilarPin" DROP CONSTRAINT "SimilarPin_sourcePinId_fkey";

-- DropForeignKey
ALTER TABLE "SimilarPin" DROP CONSTRAINT "SimilarPin_targetPinId_fkey";

-- DropIndex
DROP INDEX "SimilarPin_sourcePinId_idx";

-- DropIndex
DROP INDEX "SimilarPin_targetPinId_idx";

-- DropIndex
DROP INDEX "SimilarPin_sourcePinId_targetPinId_key";

-- DropIndex
DROP INDEX "Pin_tenantId_levelId_status_deletedAt_createdAt_idx";

-- DropTable
DROP TABLE "SimilarPin";
