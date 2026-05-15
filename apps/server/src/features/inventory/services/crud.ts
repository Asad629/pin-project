import { getLocationById } from "@/features/locations/utils/locationUtils";
import {
  buildVisibility,
  type FilterContext,
} from "@/features/pins/services/pinFilterBuilder";
import { getTenant } from "@/lib/tenantContext";
import { log } from "@/middleware/logger";
import type { AlertMessage } from "@/types/stream";
import { inventoryInclude, userWithDepartments } from "@/utils/commonIncludes";
import { sortByDistance } from "@/utils/nearby";
import { paginatedQuery } from "@/utils/pagination";
import Boom from "@hapi/boom";
import type {
  CreateInventoryRequest,
  UpdateInventoryRequest,
} from "@pin/contracts/inventory";
import prisma from "@pin/database";
import { PinTrigger, Source } from "@pin/database/generated/enums";
import { InventoryLogWhereInput } from "@pin/database/generated/models";
import { getPinChannel } from "../../chat/streamClient";
import { create as createPin } from "../../pins/services";
import type { InventoryFiltersParams } from "../types/inventoryFilters";
import { buildWhereClause } from "./inventoryFilterBuilder";

async function createInventoryLog(
  tx: any,
  data: {
    action: string;
    inventoryId: string;
    performedById?: string;
    updatedFieldName?: string;
    oldValue?: string;
    newValue?: string;
  },
) {
  try {
    return await tx.inventoryLog.create({ data });
  } catch (e) {
    log.error({ err: e }, "Error tracking inventory log");
  }
}

export async function listInventory(departmentIds?: string[]) {
  const where: Record<string, unknown> = {};

  if (departmentIds && departmentIds.length > 0) {
    where.departmentId = { in: departmentIds };
  }

  const inventory = await prisma.inventory.findMany({
    where,
    include: inventoryInclude,
    orderBy: { name: "asc" },
  });

  return { data: inventory };
}

export async function getInventoryMap(filters: InventoryFiltersParams) {
  if (!filters.levelId) {
    throw Boom.badRequest("levelId is required for map view");
  }

  const whereClause = buildWhereClause(filters);

  const inventory = await prisma.inventory.findMany({
    where: whereClause,
    include: inventoryInclude,
    orderBy: { name: "asc" },
  });

  return { data: inventory, meta: { totalCount: inventory.length } };
}

export async function getInventoryList(filters: InventoryFiltersParams) {
  const whereClause = buildWhereClause(filters);

  const [inventory, totalCount] = await Promise.all([
    prisma.inventory.findMany({
      where: whereClause,
      include: inventoryInclude,
      orderBy: { name: "asc" },
      ...(filters.limit &&
        filters.limit > 0 && {
          take: filters.limit,
          skip: filters.offset,
        }),
    }),
    prisma.inventory.count({ where: whereClause }),
  ]);

  return { data: inventory, meta: { totalCount } };
}

export async function searchInventory(
  query: string,
  limit: number,
  offset: number,
) {
  const where = {
    OR: [
      { name: { contains: query, mode: "insensitive" as const } },
      {
        category: {
          name: { contains: query, mode: "insensitive" as const },
        },
      },
      { internalId: { contains: query, mode: "insensitive" as const } },
      {
        physicalLocation: { contains: query, mode: "insensitive" as const },
      },
      {
        supplier: {
          name: { contains: query, mode: "insensitive" as const },
        },
      },
      {
        location: {
          name: { contains: query, mode: "insensitive" as const },
        },
      },
      {
        equipment: {
          name: { contains: query, mode: "insensitive" as const },
        },
      },
      {
        equipment: {
          serialNumber: { contains: query, mode: "insensitive" as const },
        },
      },
    ],
  };

  const result = await paginatedQuery(prisma.inventory, {
    where,
    include: inventoryInclude,
    orderBy: { name: "asc" },
    take: limit,
    skip: offset,
  });

  return { data: result.data, meta: result.meta };
}

export async function getNearbyInventory(
  lat: number,
  lon: number,
  maxResults: number,
) {
  const inventory = await prisma.inventory.findMany({
    include: inventoryInclude,
  });

  return { data: sortByDistance(inventory, lat, lon, maxResults) };
}

export async function getInventoryById(id: string, ctx?: FilterContext) {
  const pinWhere = {
    inventoryId: id,
    deletedAt: null,
    completion: null,
    status: { not: "CANCELLED" as const },
  };

  const [item, pinsCount] = await Promise.all([
    prisma.inventory.findFirst({
      where: { id },
      include: {
        ...inventoryInclude,
        logs: {
          include: { performedBy: true },
          orderBy: { createdAt: "desc" as const },
          take: 20,
        },
      },
    }),
    prisma.pin.count({
      where: ctx ? { AND: [pinWhere, buildVisibility(ctx)] } : pinWhere,
    }),
  ]);

  if (!item) throw Boom.notFound("Inventory not found");
  return { data: { ...item, pinsCount } };
}

export async function getInventoryLogs(
  id: string,
  limit: number,
  offset: number,
) {
  const inventory = await prisma.inventory.findFirst({
    where: { id },
    select: { id: true },
  });

  if (!inventory) {
    throw Boom.notFound("Inventory not found");
  }

  const where = { inventoryId: id };

  const [logs, totalCount] = await Promise.all([
    prisma.inventoryLog.findMany({
      where: where as InventoryLogWhereInput,
      select: {
        id: true,
        action: true,
        newValue: true,
        oldValue: true,
        updatedFieldName: true,
        isSystemAction: true,
        createdAt: true,
        performedBy: userWithDepartments,
      },
      orderBy: { createdAt: "desc" },
      take: limit,
      skip: offset,
    }),
    prisma.inventoryLog.count({ where: where as InventoryLogWhereInput }),
  ]);

  return { data: logs, meta: { totalCount } };
}

export async function createInventory(
  input: CreateInventoryRequest,
  createdById: string,
) {
  const { mediaIds, mappedinLocationId, ...data } = input;

  const location = mappedinLocationId
    ? await getLocationById(mappedinLocationId)
    : null;

  const result = await prisma.$transaction(async (tx) => {
    const newItem = await (tx.inventory as any).create({
      data: {
        ...data,
        locationId: location?.id,
        createdById,
        media: mediaIds
          ? { connect: mediaIds.map((id: string) => ({ id })) }
          : undefined,
      },
      include: inventoryInclude,
    });

    await createInventoryLog(tx, {
      action: "CREATED",
      inventoryId: newItem.id,
      performedById: createdById,
    });

    return newItem;
  });

  return { data: result };
}

export async function updateInventory(
  id: string,
  input: UpdateInventoryRequest,
  performedById: string,
) {
  const tenant = getTenant();
  const { mappedinLocationId, notes, ...updateData } = input;
  const location = mappedinLocationId
    ? await getLocationById(mappedinLocationId)
    : null;

  const currentItem = await prisma.inventory.findFirst({
    where: { id },
    include: inventoryInclude,
  });
  if (!currentItem) throw Boom.notFound("Inventory item not found");

  const updatedItem = await prisma.$transaction(async (tx) => {
    const updatedItem = await tx.inventory.update({
      where: { id },
      data: {
        ...updateData,
        locationId: location?.id ?? currentItem.locationId,
      },
      include: inventoryInclude,
    });

    const oldRaw = {
      name: currentItem.name,
      category: currentItem.category.name,
      supplier: currentItem.supplier?.name,
      costPerUnit: currentItem.costPerUnit,
      department: currentItem.department.name,
      equipment: currentItem.equipment?.name,
      location: currentItem.location?.name,
      maxQuantityOnHand: currentItem.maxQuantityOnHand,
      minThreshold: currentItem.minThreshold,
      quantityOnHand: currentItem.quantityOnHand,
      unit: currentItem.unit,
      internalId: currentItem.internalId,
      physicalLocation: currentItem.physicalLocation,
    };

    const newRaw = {
      name: updatedItem.name,
      category: updatedItem.category.name,
      supplier: updatedItem.supplier?.name,
      costPerUnit: updatedItem.costPerUnit,
      department: updatedItem.department.name,
      equipment: updatedItem.equipment?.name,
      location: updatedItem.location?.name,
      maxQuantityOnHand: updatedItem.maxQuantityOnHand,
      minThreshold: updatedItem.minThreshold,
      quantityOnHand: updatedItem.quantityOnHand,
      unit: updatedItem.unit,
      internalId: updatedItem.internalId,
      physicalLocation: updatedItem.physicalLocation,
    };

    const logPromises = Object.keys(oldRaw).map((field) => {
      const key = field as keyof typeof oldRaw;
      const oldVal = oldRaw[key] ? String(oldRaw[key]) : "Null";
      const newVal = newRaw[key] ? String(newRaw[key]) : "Null";

      if (oldVal !== newVal) {
        return createInventoryLog(tx, {
          action: "EDITED",
          inventoryId: id,
          performedById,
          updatedFieldName: field,
          oldValue: oldVal,
          newValue: newVal,
        });
      }
    });

    await Promise.all(logPromises.filter(Boolean));

    if (notes) {
      const quantityDelta =
        updatedItem.quantityOnHand - currentItem.quantityOnHand;
      const prefix =
        quantityDelta > 0
          ? "[Inventory restock]"
          : quantityDelta < 0
            ? "[Inventory use]"
            : null;
      await tx.note.create({
        data: {
          inventoryId: id,
          userId: performedById,
          content: prefix ? `${prefix} ${notes}` : notes,
          tenantId: currentItem.tenantId,
        },
      });
    }

    return updatedItem;
  });

  await checkLowStockAlerts(updatedItem, currentItem, id, tenant);

  return { data: updatedItem };
}

async function checkLowStockAlerts(
  updatedItem: any,
  currentItem: any,
  id: string,
  tenant: any,
) {
  const hasThreshold = updatedItem.minThreshold !== null;
  if (!hasThreshold) return;

  const isNowBelowOrEqualThreshold =
    updatedItem.minThreshold !== null &&
    updatedItem.quantityOnHand <= updatedItem.minThreshold;
  const quantityDecreased =
    updatedItem.quantityOnHand < currentItem.quantityOnHand;

  if (!isNowBelowOrEqualThreshold || !quantityDecreased) return;

  const existingPin = await prisma.pin.findFirst({
    where: {
      inventoryId: id,
      status: { in: ["IN_PROGRESS", "TODO"] },
      title: { contains: "Low Stock", mode: "insensitive" },
    },
    orderBy: { createdAt: "desc" },
    include: { department: true },
  });

  if (!existingPin) {
    try {
      const location = updatedItem.locationId
        ? await prisma.locations.findFirst({
            where: { id: updatedItem.locationId },
          })
        : null;

      await createPin({
        title: `Low Stock:${updatedItem.name}`,
        description:
          "Inventory is low, please check remaining stock and make a new order.",
        departmentId: updatedItem.department.id,
        inventoryId: updatedItem.id,
        urgent: false,
        levelId: updatedItem.levelId,
        locationId: updatedItem.locationId,
        coordinates: updatedItem.coordinates,
        mappedinLocationId: location?.mappedinLocationId,
        source: Source.SYSTEM,
        triggerReason: PinTrigger.LOW_INVENTORY,
      });
    } catch (e) {
      log.error(
        { err: e, tenantCode: tenant.code, inventoryId: updatedItem.id },
        "Failed to create restock pin for inventory",
      );
    }
  } else {
    const pinChannel = await getPinChannel(existingPin.id);
    if (pinChannel) {
      const message: AlertMessage = {
        title: "Stock Alert",
        text: `${updatedItem.name} dropped from ${currentItem.quantityOnHand} to ${updatedItem.quantityOnHand}. Please restock.`,
        user_id: Source.SYSTEM,
        type: "system",
        isAlert: true,
        alertLevel: "warning",
      };
      await pinChannel.sendMessage(message);
    }
  }
}

export async function deleteInventory(id: string, performedById: string) {
  const item = await prisma.inventory.findFirst({
    where: { id },
    include: { media: { select: { id: true } } },
  });

  if (!item) throw Boom.notFound("Inventory item not found");

  const mediaIds = item.media.map((m: any) => m.id);
  const deletedAt = new Date();

  await prisma.$transaction(async (tx) => {
    await createInventoryLog(tx, {
      action: "DELETED",
      inventoryId: id,
      performedById,
      oldValue: `Deleted item: ${item.name}`,
    });

    if (mediaIds.length) {
      await tx.media.updateMany({
        where: { id: { in: mediaIds } },
        data: { deletedAt },
      });
    }

    await tx.inventory.update({
      where: { id },
      data: { deletedAt },
    });
  });
}
