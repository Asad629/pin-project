import { getTenant } from "@/lib/tenantContext";
import prisma from "@pin/database";

interface EquipmentAnalyticsFilters {
  departmentIds?: string[];
}

interface ConditionBreakdown {
  condition: string;
  count: number;
  percentage: number;
}

interface DepartmentEquipmentBreakdown {
  departmentId: string;
  departmentName: string;
  departmentColor: string | null;
  departmentIcon: string | null;
  total: number;
  excellent: number;
  good: number;
  poor: number;
  outOfService: number;
}

interface EquipmentTypeBreakdown {
  typeId: string;
  typeName: string;
  typeColor: string | null;
  typeIcon: string | null;
  count: number;
  percentage: number;
}

interface EolItem {
  id: string;
  name: string;
  condition: string;
  endOfLifeDate: string;
  departmentName: string | null;
  locationName: string | null;
  daysUntilEol: number;
}

interface AlertItem {
  id: string;
  name: string;
  condition: string;
  departmentName: string | null;
  locationName: string | null;
}

export interface EquipmentAnalyticsData {
  overview: {
    total: number;
    excellent: number;
    good: number;
    poor: number;
    outOfService: number;
    approachingEol: number;
    avgAge: number;
  };
  conditionBreakdown: ConditionBreakdown[];
  departmentBreakdown: DepartmentEquipmentBreakdown[];
  typeBreakdown: EquipmentTypeBreakdown[];
  eolItems: EolItem[];
  alerts: AlertItem[];
}

const joinDeptNames = (
  departments: Array<{ name: string }> | null | undefined,
): string | null => {
  if (!departments || departments.length === 0) return null;
  return departments.map((d) => d.name).join(", ");
};

export async function getEquipmentAnalytics(
  filters: EquipmentAnalyticsFilters,
): Promise<EquipmentAnalyticsData> {
  const tenant = getTenant();
  const where: any = { tenant: { id: tenant.id } };

  if (filters.departmentIds?.length) {
    where.departments = { some: { id: { in: filters.departmentIds } } };
  }

  const now = new Date();
  const eolThreshold = new Date(now);
  eolThreshold.setDate(eolThreshold.getDate() + 90);

  const [equipment, conditionGroups, eolEquipment, alertEquipment] =
    await Promise.all([
      prisma.equipment.findMany({
        where,
        select: {
          id: true,
          installDate: true,
          equipmentTypeId: true,
          equipmentType: {
            select: { id: true, name: true, color: true, icon: true },
          },
        },
      }),
      prisma.equipment.groupBy({
        by: ["condition"],
        where,
        _count: { _all: true },
      }),
      prisma.equipment.findMany({
        where: {
          ...where,
          endOfLifeDate: { not: null, lte: eolThreshold },
        },
        select: {
          id: true,
          name: true,
          condition: true,
          endOfLifeDate: true,
          departments: { select: { name: true } },
          location: { select: { name: true } },
        },
        orderBy: { endOfLifeDate: "asc" },
        take: 20,
      }),
      prisma.equipment.findMany({
        where: {
          ...where,
          condition: { in: ["POOR", "OUT_OF_SERVICE"] },
        },
        select: {
          id: true,
          name: true,
          condition: true,
          departments: { select: { name: true } },
          location: { select: { name: true } },
        },
        orderBy: { name: "asc" },
        take: 20,
      }),
    ]);

  const total = equipment.length;
  const conditionMap: Record<string, number> = {
    EXCELLENT: 0,
    GOOD: 0,
    POOR: 0,
    OUT_OF_SERVICE: 0,
  };
  for (const g of conditionGroups) {
    conditionMap[g.condition] = g._count._all;
  }

  const conditionBreakdown: ConditionBreakdown[] = Object.entries(
    conditionMap,
  ).map(([condition, count]) => ({
    condition,
    count,
    percentage: total > 0 ? Math.round((count / total) * 100) : 0,
  }));

  let avgAge = 0;
  if (equipment.length) {
    const withInstallDate = equipment.filter((e) => e.installDate);
    if (withInstallDate.length) {
      const totalDays = withInstallDate.reduce((sum, e) => {
        const days =
          (now.getTime() - new Date(e.installDate!).getTime()) /
          (1000 * 60 * 60 * 24);
        return sum + days;
      }, 0);
      avgAge = Math.round((totalDays / withInstallDate.length / 365) * 10) / 10;
    }
  }

  // Department breakdown: query from the department side and bucket by condition.
  // An equipment in N departments contributes one count to each of those N
  // departments — sum of department totals exceeds overview.total by design.
  const departmentsForBreakdown = await prisma.department.findMany({
    where: {
      tenantId: tenant.id,
      ...(filters.departmentIds?.length
        ? { id: { in: filters.departmentIds } }
        : {}),
    },
    select: {
      id: true,
      name: true,
      color: true,
      icon: true,
      equipment: {
        where: { tenant: { id: tenant.id } },
        select: { condition: true },
      },
    },
  });

  const departmentBreakdown: DepartmentEquipmentBreakdown[] =
    departmentsForBreakdown
      .map((dept) => {
        const entry: DepartmentEquipmentBreakdown = {
          departmentId: dept.id,
          departmentName: dept.name,
          departmentColor: dept.color,
          departmentIcon: dept.icon,
          total: dept.equipment.length,
          excellent: 0,
          good: 0,
          poor: 0,
          outOfService: 0,
        };
        for (const e of dept.equipment) {
          const key =
            e.condition === "OUT_OF_SERVICE"
              ? "outOfService"
              : (e.condition.toLowerCase() as "excellent" | "good" | "poor");
          entry[key] += 1;
        }
        return entry;
      })
      .filter((d) => d.total > 0)
      .sort((a, b) => b.total - a.total);

  const typeMap = new Map<
    string,
    { name: string; color: string | null; icon: string | null; count: number }
  >();
  for (const e of equipment) {
    const t = e.equipmentType;
    const existing = typeMap.get(t.id) || {
      name: t.name,
      color: t.color,
      icon: t.icon,
      count: 0,
    };
    existing.count++;
    typeMap.set(t.id, existing);
  }

  const typeBreakdown: EquipmentTypeBreakdown[] = Array.from(typeMap.entries())
    .map(([typeId, data]) => ({
      typeId,
      typeName: data.name,
      typeColor: data.color,
      typeIcon: data.icon,
      count: data.count,
      percentage: total > 0 ? Math.round((data.count / total) * 100) : 0,
    }))
    .sort((a, b) => b.count - a.count);

  const eolItems: EolItem[] = eolEquipment.map((e) => ({
    id: e.id,
    name: e.name,
    condition: e.condition,
    endOfLifeDate: e.endOfLifeDate!.toISOString(),
    departmentName: joinDeptNames(e.departments),
    locationName: e.location?.name || null,
    daysUntilEol: Math.ceil(
      (new Date(e.endOfLifeDate!).getTime() - now.getTime()) /
        (1000 * 60 * 60 * 24),
    ),
  }));

  const alerts: AlertItem[] = alertEquipment.map((e) => ({
    id: e.id,
    name: e.name,
    condition: e.condition,
    departmentName: joinDeptNames(e.departments),
    locationName: e.location?.name || null,
  }));

  return {
    overview: {
      total,
      excellent: conditionMap.EXCELLENT,
      good: conditionMap.GOOD,
      poor: conditionMap.POOR,
      outOfService: conditionMap.OUT_OF_SERVICE,
      approachingEol: eolItems.length,
      avgAge,
    },
    conditionBreakdown,
    departmentBreakdown,
    typeBreakdown,
    eolItems,
    alerts,
  };
}
