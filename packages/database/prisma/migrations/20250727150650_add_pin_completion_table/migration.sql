-- CreateTable
CREATE TABLE "PinCompletion" (
    "id" TEXT NOT NULL,
    "incidentId" TEXT NOT NULL,
    "completedById" TEXT NOT NULL,
    "completedAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "totalTimeMinutes" INTEGER,
    "noteContent" TEXT,
    "images" TEXT[],

    CONSTRAINT "PinCompletion_pkey" PRIMARY KEY ("id")
);

-- CreateIndex
CREATE UNIQUE INDEX "PinCompletion_incidentId_key" ON "PinCompletion"("incidentId");

-- CreateIndex
CREATE INDEX "PinCompletion_completedById_idx" ON "PinCompletion"("completedById");

-- CreateIndex
CREATE INDEX "PinCompletion_completedAt_idx" ON "PinCompletion"("completedAt");

-- CreateIndex
CREATE INDEX "PinCompletion_totalTimeMinutes_idx" ON "PinCompletion"("totalTimeMinutes");

-- AddForeignKey
ALTER TABLE "PinCompletion" ADD CONSTRAINT "PinCompletion_incidentId_fkey" FOREIGN KEY ("incidentId") REFERENCES "Incident"("id") ON DELETE CASCADE ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "PinCompletion" ADD CONSTRAINT "PinCompletion_completedById_fkey" FOREIGN KEY ("completedById") REFERENCES "Employee"("id") ON DELETE RESTRICT ON UPDATE CASCADE;
