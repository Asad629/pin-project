-- AlterEnum - Add QUARTERLY (YEARLY already exists)
ALTER TYPE "RecurrenceFrequency" ADD VALUE IF NOT EXISTS 'QUARTERLY';
ALTER TYPE "RecurrenceFrequency" ADD VALUE IF NOT EXISTS 'YEARLY';
