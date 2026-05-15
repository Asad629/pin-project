-- AlterEnum
-- This migration adds more than one value to an enum.
-- With PostgreSQL versions 11 and earlier, this is not possible
-- in a single migration. This can be worked around by creating
-- multiple migrations, each migration adding only one value to
-- the enum.


ALTER TYPE "PinLogAction" ADD VALUE 'FORM_FIELD_ADDED';
ALTER TYPE "PinLogAction" ADD VALUE 'FORM_FIELD_DELETED';
ALTER TYPE "PinLogAction" ADD VALUE 'FORM_COMPLETED';
ALTER TYPE "PinLogAction" ADD VALUE 'FORM_EDITED';

-- CreateTable
CREATE TABLE "FormField" (
    "id" TEXT NOT NULL,
    "incidentId" TEXT NOT NULL,
    "name" TEXT NOT NULL,
    "position" INTEGER NOT NULL,
    "required" BOOLEAN NOT NULL DEFAULT false,
    "createdAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "updatedAt" TIMESTAMP(3) NOT NULL,
    "modifiedBy" TEXT,

    CONSTRAINT "FormField_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "FormFieldValue" (
    "id" TEXT NOT NULL,
    "formFieldId" TEXT NOT NULL,
    "value" TEXT NOT NULL,
    "filledById" TEXT NOT NULL,
    "createdAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "updatedAt" TIMESTAMP(3) NOT NULL,

    CONSTRAINT "FormFieldValue_pkey" PRIMARY KEY ("id")
);

-- CreateIndex
CREATE INDEX "FormField_incidentId_position_idx" ON "FormField"("incidentId", "position");

-- CreateIndex
CREATE UNIQUE INDEX "FormFieldValue_formFieldId_key" ON "FormFieldValue"("formFieldId");

-- CreateIndex
CREATE INDEX "FormFieldValue_formFieldId_idx" ON "FormFieldValue"("formFieldId");

-- CreateIndex
CREATE INDEX "FormFieldValue_filledById_idx" ON "FormFieldValue"("filledById");

-- AddForeignKey
ALTER TABLE "FormField" ADD CONSTRAINT "FormField_incidentId_fkey" FOREIGN KEY ("incidentId") REFERENCES "Incident"("id") ON DELETE CASCADE ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "FormField" ADD CONSTRAINT "FormField_modifiedBy_fkey" FOREIGN KEY ("modifiedBy") REFERENCES "Employee"("id") ON DELETE SET NULL ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "FormFieldValue" ADD CONSTRAINT "FormFieldValue_formFieldId_fkey" FOREIGN KEY ("formFieldId") REFERENCES "FormField"("id") ON DELETE CASCADE ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "FormFieldValue" ADD CONSTRAINT "FormFieldValue_filledById_fkey" FOREIGN KEY ("filledById") REFERENCES "Employee"("id") ON DELETE RESTRICT ON UPDATE CASCADE;
