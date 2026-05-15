-- Prevent duplicate category names within a project at the database level.
-- Application-level check in pinCategories.ts is preserved for friendlier errors,
-- but this constraint serves as a backstop against races.
CREATE UNIQUE INDEX "ProjectPinCategory_projectId_name_key" ON "ProjectPinCategory"("projectId", "name");
