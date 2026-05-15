-- Clear all existing refresh tokens since they are stored unhashed.
-- After this migration, tokens are stored as SHA-256 hashes.
-- All users will need to re-login.
DELETE FROM "RefreshToken";
