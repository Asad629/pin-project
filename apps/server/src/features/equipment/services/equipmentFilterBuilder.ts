import type { Prisma } from "@pin/database/generated/client";
import type {
  ConditionCounts,
  EquipmentFiltersParams,
} from "../types/equipmentFilters";

interface BuildWhereOptions {
  excludeCondition?: boolean;
}

export function buildWhereClause(
  filters: EquipmentFiltersParams,
  options: BuildWhereOptions = {},
): Prisma.EquipmentWhereInput {
  const conditions: Prisma.EquipmentWhereInput[] = [];

  if (!options.excludeCondition && filters.condition) {
    conditions.push({ condition: filters.condition });
  }

  if (filters.equipmentTypeId) {
    conditions.push({ equipmentTypeId: filters.equipmentTypeId });
  }

  if (filters.departmentIds?.length) {
    conditions.push({
      departments: { some: { id: { in: filters.departmentIds } } },
    });
  }

  if (filters.building) {
    conditions.push({ location: { building: filters.building } });
  }

  if (filters.levelId) {
    conditions.push({ levelId: filters.levelId });
  }

  if (filters.locationId) {
    conditions.push({ locationId: filters.locationId });
  }

  if (filters.endOfLifeYear) {
    const startOfYear = new Date(filters.endOfLifeYear, 0, 1);
    const startOfNextYear = new Date(filters.endOfLifeYear + 1, 0, 1);
    conditions.push({
      endOfLifeDate: {
        gte: startOfYear,
        lt: startOfNextYear,
      },
    });
  }

  if (conditions.length === 0) {
    return {};
  }

  return { AND: conditions };
}

export async function buildConditionCounts(
  prisma: any,
  filters: EquipmentFiltersParams,
): Promise<ConditionCounts> {
  const baseWhere = buildWhereClause(filters, { excludeCondition: true });

  const groups = await prisma.equipment.groupBy({
    by: ["condition"],
    where: baseWhere,
    _count: { _all: true },
  });

  const countMap: Record<string, number> = {};
  let total = 0;
  for (const g of groups) {
    countMap[g.condition] = g._count._all;
    total += g._count._all;
  }

  return {
    excellent: countMap["EXCELLENT"] ?? 0,
    good: countMap["GOOD"] ?? 0,
    poor: countMap["POOR"] ?? 0,
    outOfService: countMap["OUT_OF_SERVICE"] ?? 0,
    total,
  };
}
