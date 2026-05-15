-- Permission cleanup: add users.delete, departments.delete, rename chat.admin → chat.broadcast, ensure baseline permissions

-- Add users.delete to roles that have users.write
UPDATE "Role"
SET permissions = (
  SELECT jsonb_agg(val)
  FROM (
    SELECT DISTINCT jsonb_array_elements_text(permissions::jsonb) AS val
    UNION
    SELECT 'users.delete'
  ) sub
)
WHERE permissions::jsonb ? 'users.write'
  AND NOT permissions::jsonb ? 'users.delete';

-- Add departments.delete to roles that have departments.write
UPDATE "Role"
SET permissions = (
  SELECT jsonb_agg(val)
  FROM (
    SELECT DISTINCT jsonb_array_elements_text(permissions::jsonb) AS val
    UNION
    SELECT 'departments.delete'
  ) sub
)
WHERE permissions::jsonb ? 'departments.write'
  AND NOT permissions::jsonb ? 'departments.delete';

-- Rename chat.admin → chat.broadcast
UPDATE "Role"
SET permissions = (
  SELECT jsonb_agg(val)
  FROM (
    SELECT DISTINCT jsonb_array_elements_text(permissions::jsonb) AS val
    EXCEPT
    SELECT 'chat.admin'
    UNION
    SELECT 'chat.broadcast'
  ) sub
)
WHERE permissions::jsonb ? 'chat.admin';

-- Ensure all roles have baseline permissions
UPDATE "Role"
SET permissions = (
  SELECT jsonb_agg(val)
  FROM (
    SELECT DISTINCT jsonb_array_elements_text(permissions::jsonb) AS val
    UNION SELECT 'pins.read'
    UNION SELECT 'users.read'
    UNION SELECT 'departments.read'
    UNION SELECT 'locations.read'
  ) sub
);
