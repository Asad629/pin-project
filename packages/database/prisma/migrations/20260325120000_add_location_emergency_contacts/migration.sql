-- CreateTable
CREATE TABLE "LocationEmergencyContact" (
    "id" TEXT NOT NULL,
    "locationId" TEXT NOT NULL,
    "name" TEXT,
    "title" TEXT,
    "phone" TEXT,
    "email" TEXT,
    "createdAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "updatedAt" TIMESTAMP(3) NOT NULL,

    CONSTRAINT "LocationEmergencyContact_pkey" PRIMARY KEY ("id")
);

-- CreateIndex
CREATE INDEX "LocationEmergencyContact_locationId_idx" ON "LocationEmergencyContact"("locationId");

-- AddForeignKey
ALTER TABLE "LocationEmergencyContact" ADD CONSTRAINT "LocationEmergencyContact_locationId_fkey" FOREIGN KEY ("locationId") REFERENCES "Locations"("id") ON DELETE CASCADE ON UPDATE CASCADE;

-- Migrate existing emergency contact data into the new table
INSERT INTO "LocationEmergencyContact" ("id", "locationId", "name", "title", "phone", "email", "updatedAt")
SELECT
    gen_random_uuid(),
    "id",
    "emergencyContactName",
    "emergencyContactTitle",
    "emergencyContactPhone",
    "emergencyContactEmail",
    NOW()
FROM "Locations"
WHERE "emergencyContactName" IS NOT NULL
   OR "emergencyContactTitle" IS NOT NULL
   OR "emergencyContactPhone" IS NOT NULL
   OR "emergencyContactEmail" IS NOT NULL;

-- Drop old columns
ALTER TABLE "Locations" DROP COLUMN "emergencyContactName";
ALTER TABLE "Locations" DROP COLUMN "emergencyContactPhone";
ALTER TABLE "Locations" DROP COLUMN "emergencyContactEmail";
ALTER TABLE "Locations" DROP COLUMN "emergencyContactTitle";
