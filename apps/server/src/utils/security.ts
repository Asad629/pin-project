import Boom from "@hapi/boom";
import prisma from "@pin/database";

type TenantModel =
  | "user"
  | "role"
  | "department"
  | "equipment"
  | "inventory"
  | "locations"
  | "media"
  | "project"
  | "pin"
  | "pinGroup"
  | "tenantLevel";

function compactIds(ids: Array<string | null | undefined>): string[] {
  return [...new Set(ids.filter((id): id is string => Boolean(id)))];
}

// Validates submitted primary-key IDs using the scoped Prisma client. The
// current tenant filter is added by the Prisma extension in @pin/database.
export async function assertTenantRecordsExist(
  model: TenantModel,
  ids: Array<string | null | undefined>,
  label: string,
  extraWhere: Record<string, unknown> = {},
) {
  const uniqueIds = compactIds(ids);
  if (uniqueIds.length === 0) return;

  const count = await (prisma as any)[model].count({
    where: { id: { in: uniqueIds }, ...extraWhere },
  });

  if (count !== uniqueIds.length) {
    throw Boom.badRequest(`One or more ${label} are invalid for this tenant.`);
  }
}

export async function assertTenantRecordExists(
  model: TenantModel,
  id: string | null | undefined,
  label: string,
  extraWhere: Record<string, unknown> = {},
) {
  await assertTenantRecordsExist(model, [id], label, extraWhere);
}

// App "levelId" values are MappedIn floor IDs, not TenantLevel primary keys.
export async function assertTenantLevelIdsExist(
  levelIds: Array<string | null | undefined>,
) {
  const uniqueIds = compactIds(levelIds);
  if (uniqueIds.length === 0) return;

  const count = await prisma.tenantLevel.count({
    where: { mappedinId: { in: uniqueIds } },
  });

  if (count !== uniqueIds.length) {
    throw Boom.badRequest("One or more levels are invalid for this tenant.");
  }
}
