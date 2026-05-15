-- Migrate all S3 URLs to CloudFront URLs
-- Each bucket maps to its environment-specific CloudFront distribution
-- This migration is idempotent: already-converted URLs won't match the WHERE clause

-- Helper function to map S3 bucket domain → CloudFront domain
CREATE OR REPLACE FUNCTION _resolve_cf_url(original_url TEXT) RETURNS TEXT AS $$
BEGIN
  IF original_url IS NULL THEN RETURN NULL; END IF;

  -- Already a CloudFront URL — skip
  IF original_url LIKE '%cloudfront.net%' THEN RETURN original_url; END IF;

  -- Pattern 1: Full S3 URLs → replace domain with CloudFront
  IF original_url LIKE '%pinpoint-media-production.s3%' THEN
    RETURN regexp_replace(original_url, 'https://[^/]*\.s3[^/]*\.amazonaws\.com/', 'https://d2y05g2b77p51o.cloudfront.net/');
  END IF;
  IF original_url LIKE '%pinpoint-media-staging.s3%' THEN
    RETURN regexp_replace(original_url, 'https://[^/]*\.s3[^/]*\.amazonaws\.com/', 'https://d1hs30falbz0vw.cloudfront.net/');
  END IF;
  IF original_url LIKE '%pinpoint-media-dev.s3%' THEN
    RETURN regexp_replace(original_url, 'https://[^/]*\.s3[^/]*\.amazonaws\.com/', 'https://d35e03bn8ilc6e.cloudfront.net/');
  END IF;
  -- Orphan bucket (pinpoint-media without env suffix) → resolve based on which env-specific URLs exist in Media table
  IF original_url LIKE '%pinpoint-media.s3%' THEN
    IF EXISTS (SELECT 1 FROM "Media" WHERE url LIKE '%pinpoint-media-production.s3%' LIMIT 1) THEN
      RETURN regexp_replace(original_url, 'https://[^/]*\.s3[^/]*\.amazonaws\.com/', 'https://d2y05g2b77p51o.cloudfront.net/');
    ELSIF EXISTS (SELECT 1 FROM "Media" WHERE url LIKE '%pinpoint-media-staging.s3%' LIMIT 1) THEN
      RETURN regexp_replace(original_url, 'https://[^/]*\.s3[^/]*\.amazonaws\.com/', 'https://d1hs30falbz0vw.cloudfront.net/');
    ELSE
      RETURN regexp_replace(original_url, 'https://[^/]*\.s3[^/]*\.amazonaws\.com/', 'https://d35e03bn8ilc6e.cloudfront.net/');
    END IF;
  END IF;

  -- Pattern 2: Raw key (no http prefix) → detect env from existing Media URLs
  IF original_url NOT LIKE 'http%' THEN
    IF EXISTS (SELECT 1 FROM "Media" WHERE url LIKE '%pinpoint-media-production.s3%' LIMIT 1) THEN
      RETURN 'https://d2y05g2b77p51o.cloudfront.net/' || original_url;
    ELSIF EXISTS (SELECT 1 FROM "Media" WHERE url LIKE '%pinpoint-media-staging.s3%' LIMIT 1) THEN
      RETURN 'https://d1hs30falbz0vw.cloudfront.net/' || original_url;
    ELSE
      RETURN 'https://d35e03bn8ilc6e.cloudfront.net/' || original_url;
    END IF;
  END IF;

  RETURN original_url;
END;
$$ LANGUAGE plpgsql;

-- Apply to all tables with media URLs
UPDATE "Media" SET url = _resolve_cf_url(url) WHERE url IS NOT NULL AND url NOT LIKE '%cloudfront.net%';
UPDATE "Department" SET icon = _resolve_cf_url(icon) WHERE icon IS NOT NULL AND icon NOT LIKE '%cloudfront.net%';
UPDATE "Department" SET image = _resolve_cf_url(image) WHERE image IS NOT NULL AND image NOT LIKE '%cloudfront.net%';
UPDATE "User" SET "profilePicture" = _resolve_cf_url("profilePicture") WHERE "profilePicture" IS NOT NULL AND "profilePicture" NOT LIKE '%cloudfront.net%';
UPDATE "Tenant" SET "logoUrl" = _resolve_cf_url("logoUrl") WHERE "logoUrl" IS NOT NULL AND "logoUrl" NOT LIKE '%cloudfront.net%';
UPDATE "Manufacturer" SET logo = _resolve_cf_url(logo) WHERE logo IS NOT NULL AND logo NOT LIKE '%cloudfront.net%';
UPDATE "EquipmentType" SET icon = _resolve_cf_url(icon) WHERE icon IS NOT NULL AND icon NOT LIKE '%cloudfront.net%';

-- Backfill Media.key from url for any records still missing it
UPDATE "Media" SET key = regexp_replace(url, 'https://[^/]+/', '') WHERE key IS NULL AND url IS NOT NULL;

-- Clean up helper function
DROP FUNCTION _resolve_cf_url;
