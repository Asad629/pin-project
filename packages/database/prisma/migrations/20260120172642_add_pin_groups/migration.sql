-- AlterTable
ALTER TABLE "Pin" ADD COLUMN     "groupId" TEXT;

-- CreateTable
CREATE TABLE "PinGroup" (
    "id" TEXT NOT NULL,
    "title" TEXT NOT NULL,
    "description" TEXT,
    "createdById" TEXT NOT NULL,
    "createdAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "updatedAt" TIMESTAMP(3) NOT NULL,
    "deletedAt" TIMESTAMP(3),
    "tenantId" TEXT NOT NULL,

    CONSTRAINT "PinGroup_pkey" PRIMARY KEY ("id")
);

-- CreateIndex
CREATE INDEX "PinGroup_tenantId_idx" ON "PinGroup"("tenantId");

-- CreateIndex
CREATE INDEX "PinGroup_createdById_idx" ON "PinGroup"("createdById");

-- CreateIndex
CREATE INDEX "PinGroup_deletedAt_idx" ON "PinGroup"("deletedAt");

-- CreateIndex
CREATE INDEX "PinGroup_createdAt_idx" ON "PinGroup"("createdAt");

-- CreateIndex
CREATE INDEX "Pin_groupId_idx" ON "Pin"("groupId");

-- AddForeignKey
ALTER TABLE "Pin" ADD CONSTRAINT "Pin_groupId_fkey" FOREIGN KEY ("groupId") REFERENCES "PinGroup"("id") ON DELETE SET NULL ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "PinGroup" ADD CONSTRAINT "PinGroup_createdById_fkey" FOREIGN KEY ("createdById") REFERENCES "Employee"("id") ON DELETE RESTRICT ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "PinGroup" ADD CONSTRAINT "PinGroup_tenantId_fkey" FOREIGN KEY ("tenantId") REFERENCES "Tenant"("id") ON DELETE RESTRICT ON UPDATE CASCADE;
