import prisma from "@pin/database";
import type { Prisma } from "@pin/database/generated/client";
import type { InventoryFiltersParams } from "../types/inventoryFilters";

export function buildWhereClause(
  filters: InventoryFiltersParams,
): Prisma.InventoryWhereInput {
  const conditions: Prisma.InventoryWhereInput[] = [];

  if (filters.departmentIds?.length) {
    conditions.push({ departmentId: { in: filters.departmentIds } });
  }

  if (filters.categoriesIds?.length) {
    conditions.push({ categoryId: { in: filters.categoriesIds } });
  }

  if (filters.supplierId) {
    conditions.push({ supplierId: filters.supplierId });
  }

  if (filters.levelId) {
    conditions.push({ levelId: filters.levelId });
  }

  if (filters.status) {
    const selectedStatuses = filters.status ?? [];
    if (selectedStatuses.length > 0) {
      const checkInStock = selectedStatuses.includes("inStock");
      const checkLowStock = selectedStatuses.includes("lowStock");
      const checkOutStock = selectedStatuses.includes("outOfStock");
      const checkOverstocked = selectedStatuses.includes("overstocked");
      const statusConditions: Prisma.InventoryWhereInput[] = [];
      if (checkInStock)
        statusConditions.push({
          quantityOnHand: {
            gte: prisma.inventory.fields.minThreshold,
            lte: prisma.inventory.fields.maxQuantityOnHand,
          },
        });
      if (checkLowStock)
        statusConditions.push({
          quantityOnHand: { lt: prisma.inventory.fields.minThreshold },
        });
      if (checkOutStock)
        statusConditions.push({
          quantityOnHand: 0,
        });
      if (checkOverstocked)
        statusConditions.push({
          quantityOnHand: { gt: prisma.inventory.fields.maxQuantityOnHand },
        });
      conditions.push({ OR: statusConditions });
    }
  }

  return { AND: conditions };
}
