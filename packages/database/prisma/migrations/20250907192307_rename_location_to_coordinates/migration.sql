-- Rename location column to coordinates in Incident table
-- This preserves all existing data
ALTER TABLE "Incident" RENAME COLUMN "location" TO "coordinates";