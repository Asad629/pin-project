-- CreateEnum
CREATE TYPE "EquipmentAction" AS ENUM ('CREATED', 'EDITED', 'DELETED', 'CONDITION_CHANGED');

-- CreateTable
CREATE TABLE "EquipmentLog" (
    "id" TEXT NOT NULL,
    "action" "EquipmentAction" NOT NULL,
    "isSystemAction" BOOLEAN NOT NULL DEFAULT false,
    "equipmentId" TEXT,
    "performedById" TEXT,
    "tenantId" TEXT NOT NULL,
    "updatedFieldName" TEXT,
    "oldValue" TEXT,
    "newValue" TEXT,
    "createdAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,

    CONSTRAINT "EquipmentLog_pkey" PRIMARY KEY ("id")
);

-- CreateIndex
CREATE INDEX "EquipmentLog_equipmentId_idx" ON "EquipmentLog"("equipmentId");

-- CreateIndex
CREATE INDEX "EquipmentLog_tenantId_idx" ON "EquipmentLog"("tenantId");

-- CreateIndex
CREATE INDEX "EquipmentLog_performedById_idx" ON "EquipmentLog"("performedById");

-- CreateIndex
CREATE INDEX "EquipmentLog_createdAt_idx" ON "EquipmentLog"("createdAt");

-- AddForeignKey
ALTER TABLE "EquipmentLog" ADD CONSTRAINT "EquipmentLog_equipmentId_fkey" FOREIGN KEY ("equipmentId") REFERENCES "Equipment"("id") ON DELETE SET NULL ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "EquipmentLog" ADD CONSTRAINT "EquipmentLog_performedById_fkey" FOREIGN KEY ("performedById") REFERENCES "Employee"("id") ON DELETE SET NULL ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "EquipmentLog" ADD CONSTRAINT "EquipmentLog_tenantId_fkey" FOREIGN KEY ("tenantId") REFERENCES "Tenant"("id") ON DELETE RESTRICT ON UPDATE CASCADE;
