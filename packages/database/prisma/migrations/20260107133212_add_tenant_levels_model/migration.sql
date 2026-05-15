-- CreateTable
CREATE TABLE "TenantLevel" (
    "id" TEXT NOT NULL,
    "tenantId" TEXT NOT NULL,
    "mappedinId" TEXT NOT NULL,
    "name" TEXT NOT NULL,
    "shortName" TEXT,
    "sortOrder" INTEGER NOT NULL DEFAULT 0,
    "isDefault" BOOLEAN NOT NULL DEFAULT false,
    "createdAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "updatedAt" TIMESTAMP(3) NOT NULL,

    CONSTRAINT "TenantLevel_pkey" PRIMARY KEY ("id")
);

-- CreateIndex
CREATE INDEX "TenantLevel_tenantId_idx" ON "TenantLevel"("tenantId");

-- CreateIndex
CREATE INDEX "TenantLevel_tenantId_sortOrder_idx" ON "TenantLevel"("tenantId", "sortOrder");

-- CreateIndex
CREATE UNIQUE INDEX "TenantLevel_tenantId_mappedinId_key" ON "TenantLevel"("tenantId", "mappedinId");

-- AddForeignKey
ALTER TABLE "TenantLevel" ADD CONSTRAINT "TenantLevel_tenantId_fkey" FOREIGN KEY ("tenantId") REFERENCES "Tenant"("id") ON DELETE CASCADE ON UPDATE CASCADE;
