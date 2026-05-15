-- RenameEnum
ALTER TYPE "CreatedFrom" RENAME TO "CreationPlatform";

-- RenameColumn (Pin)
ALTER TABLE "Pin" RENAME COLUMN "createdFrom" TO "creationPlatform";

-- RenameColumn (Incident)
ALTER TABLE "Incident" RENAME COLUMN "createdFrom" TO "creationPlatform";
