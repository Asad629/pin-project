import type { Prisma } from "@pin/database/generated/client";
import type { LocationFiltersParams } from "../types/locationFilters";

export function buildWhereClause(
  filters: LocationFiltersParams,
): Prisma.LocationsWhereInput {
  const conditions: Prisma.LocationsWhereInput[] = [{ deletedAt: null }];

  if (filters.building) {
    conditions.push({ building: filters.building });
  }

  if (filters.levelId) {
    conditions.push({ levelIds: { has: filters.levelId } });
  }

  return { AND: conditions };
}
