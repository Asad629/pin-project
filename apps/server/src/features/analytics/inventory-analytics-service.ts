import { getTenant } from "@/lib/tenantContext";
import prisma from "@pin/database";

interface InventoryAnalyticsFilters {
  departmentIds?: string[];
}

interface CategoryBreakdown {
  categoryId: string;
  categoryName: string;
  itemCount: number;
  totalQuantity: number;
  belowThreshold: number;
}

interface DepartmentInventoryBreakdown {
  departmentId: string;
  departmentName: string;
  departmentColor: string | null;
  departmentIcon: string | null;
  itemCount: number;
  totalQuantity: number;
  belowThreshold: number;
  totalValue: number;
}

interface LowStockItem {
  id: string;
  name: string;
  quantityOnHand: number;
  minThreshold: number;
  deficit: number;
  unit: string | null;
  departmentName: string | null;
  categoryName: string | null;
  locationName: string | null;
}

interface RecentActivity {
  id: string;
  action: string;
  inventoryId: string | null;
  inventoryName: string | null;
  performedByName: string | null;
  updatedFieldName: string | null;
  oldValue: string | null;
  newValue: string | null;
  createdAt: string;
}

export interface InventoryAnalyticsData {
  overview: {
    totalItems: number;
    totalQuantity: number;
    belowThreshold: number;
    totalValue: number;
    categoriesCount: number;
    suppliersCount: number;
  };
  categoryBreakdown: CategoryBreakdown[];
  departmentBreakdown: DepartmentInventoryBreakdown[];
  lowStockItems: LowStockItem[];
  recentActivity: RecentActivity[];
}

export async function getInventoryAnalytics(
  filters: InventoryAnalyticsFilters,
): Promise<InventoryAnalyticsData> {
  const tenant = getTenant();
  const where: any = { tenantId: tenant.id };

  if (filters.departmentIds?.length) {
    where.departmentId = { in: filters.departmentIds };
  }

  const [inventory, lowStockRaw, recentLogs, categoryCount, supplierCount] =
    await Promise.all([
      prisma.inventory.findMany({
        where,
        select: {
          id: true,
          quantityOnHand: true,
          minThreshold: true,
          costPerUnit: true,
          departmentId: true,
          categoryId: true,
          category: { select: { id: true, name: true } },
          department: {
            select: { id: true, name: true, color: true, icon: true },
          },
        },
      }),
      prisma.inventory.findMany({
        where: {
          ...where,
          minThreshold: { not: null },
        },
        select: {
          id: true,
          name: true,
          quantityOnHand: true,
          minThreshold: true,
          unit: true,
          department: { select: { name: true } },
          category: { select: { name: true } },
          location: { select: { name: true } },
        },
      }),
      prisma.inventoryLog.findMany({
        where: {
          tenantId: tenant.id,
          ...(filters.departmentIds?.length
            ? {
                inventory: {
                  departmentId: { in: filters.departmentIds },
                },
              }
            : {}),
        },
        select: {
          id: true,
          action: true,
          inventoryId: true,
          inventory: { select: { name: true } },
          performedBy: {
            select: { firstName: true, lastName: true },
          },
          updatedFieldName: true,
          oldValue: true,
          newValue: true,
          createdAt: true,
        },
        orderBy: { createdAt: "desc" },
        take: 20,
      }),
      prisma.inventoryCategory.count(),
      prisma.inventorySupplier.count({
        where: { tenantId: tenant.id },
      }),
    ]);

  const totalItems = inventory.length;
  const totalQuantity = inventory.reduce((s, i) => s + i.quantityOnHand, 0);
  const totalValue = inventory.reduce((s, i) => {
    if (!i.costPerUnit) return s;
    return s + Number(i.costPerUnit) * i.quantityOnHand;
  }, 0);

  const categoryMap = new Map<string, CategoryBreakdown>();
  for (const item of inventory) {
    const cat = item.category;
    const existing = categoryMap.get(cat.id) || {
      categoryId: cat.id,
      categoryName: cat.name,
      itemCount: 0,
      totalQuantity: 0,
      belowThreshold: 0,
    };
    existing.itemCount++;
    existing.totalQuantity += item.quantityOnHand;
    if (
      item.minThreshold !== null &&
      item.quantityOnHand <= item.minThreshold
    ) {
      existing.belowThreshold++;
    }
    categoryMap.set(cat.id, existing);
  }
  const categoryBreakdown = Array.from(categoryMap.values()).sort(
    (a, b) => b.itemCount - a.itemCount,
  );

  const deptMap = new Map<string, DepartmentInventoryBreakdown>();
  for (const item of inventory) {
    const dept = item.department;
    const existing = deptMap.get(dept.id) || {
      departmentId: dept.id,
      departmentName: dept.name,
      departmentColor: dept.color,
      departmentIcon: dept.icon,
      itemCount: 0,
      totalQuantity: 0,
      belowThreshold: 0,
      totalValue: 0,
    };
    existing.itemCount++;
    existing.totalQuantity += item.quantityOnHand;
    if (
      item.minThreshold !== null &&
      item.quantityOnHand <= item.minThreshold
    ) {
      existing.belowThreshold++;
    }
    if (item.costPerUnit) {
      existing.totalValue += Number(item.costPerUnit) * item.quantityOnHand;
    }
    deptMap.set(dept.id, existing);
  }
  const departmentBreakdown = Array.from(deptMap.values())
    .filter((d) => d.itemCount > 0)
    .sort((a, b) => b.itemCount - a.itemCount);

  const lowStockItems: LowStockItem[] = lowStockRaw
    .filter(
      (i) => i.minThreshold !== null && i.quantityOnHand <= i.minThreshold,
    )
    .map((i) => ({
      id: i.id,
      name: i.name,
      quantityOnHand: i.quantityOnHand,
      minThreshold: i.minThreshold!,
      deficit: i.minThreshold! - i.quantityOnHand,
      unit: i.unit,
      departmentName: i.department?.name || null,
      categoryName: i.category?.name || null,
      locationName: i.location?.name || null,
    }))
    .sort((a, b) => b.deficit - a.deficit)
    .slice(0, 20);

  const belowThreshold = lowStockItems.length;

  const recentActivity: RecentActivity[] = recentLogs.map((log) => ({
    id: log.id,
    action: log.action,
    inventoryId: log.inventoryId,
    inventoryName: log.inventory?.name || null,
    performedByName: log.performedBy
      ? `${log.performedBy.firstName} ${log.performedBy.lastName}`.trim()
      : null,
    updatedFieldName: log.updatedFieldName,
    oldValue: log.oldValue,
    newValue: log.newValue,
    createdAt: log.createdAt.toISOString(),
  }));

  return {
    overview: {
      totalItems,
      totalQuantity,
      belowThreshold,
      totalValue: Math.round(totalValue * 100) / 100,
      categoriesCount: categoryCount,
      suppliersCount: supplierCount,
    },
    categoryBreakdown,
    departmentBreakdown,
    lowStockItems,
    recentActivity,
  };
}
