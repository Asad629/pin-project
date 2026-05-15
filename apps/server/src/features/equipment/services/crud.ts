import {
  buildVisibility,
  type FilterContext,
} from "@/features/pins/services/pinFilterBuilder";
import { getTenantId } from "@/lib/tenantContext";
import {
  equipmentDetailInclude,
  equipmentListInclude,
  equipmentLogInclude,
  inventoryInclude,
} from "@/utils/commonIncludes";
import { sortByDistance } from "@/utils/nearby";
import { paginatedQuery } from "@/utils/pagination";
import Boom from "@hapi/boom";
import type {
  CreateEquipmentRequest,
  UpdateEquipmentRequest,
} from "@pin/contracts/equipment";
import prisma from "@pin/database";
import type { EquipmentCondition } from "@pin/database/generated/client";
import type { EquipmentFiltersParams } from "../types/equipmentFilters";
import {
  buildConditionCounts,
  buildWhereClause,
} from "./equipmentFilterBuilder";
import { createEquipmentLog } from "./equipmentLog";

const sortedDepartmentNames = (
  departments: Array<{ name: string }> | null | undefined,
): string | null => {
  if (!departments || departments.length === 0) return null;
  return [...departments]
    .map((d) => d.name)
    .sort((a, b) => a.localeCompare(b))
    .join(", ");
};

export async function getEquipmentMap(filters: EquipmentFiltersParams) {
  if (!filters.levelId) {
    throw Boom.badRequest("levelId is required for map view");
  }

  const whereClause = buildWhereClause(filters);

  const [equipment, counts] = await Promise.all([
    prisma.equipment.findMany({
      where: whereClause,
      include: equipmentListInclude,
      orderBy: { name: "asc" },
    }),
    buildConditionCounts(prisma, filters),
  ]);

  return {
    data: equipment,
    meta: { totalCount: equipment.length, counts },
  };
}

export async function getEquipmentList(filters: EquipmentFiltersParams) {
  const whereClause = buildWhereClause(filters);

  const [equipment, totalCount, counts] = await Promise.all([
    prisma.equipment.findMany({
      where: whereClause,
      include: equipmentListInclude,
      orderBy: { name: "asc" },
      ...(filters.limit &&
        filters.limit > 0 && {
          take: filters.limit,
          skip: filters.offset,
        }),
    }),
    prisma.equipment.count({ where: whereClause }),
    buildConditionCounts(prisma, filters),
  ]);

  return { data: equipment, meta: { totalCount, counts } };
}

export async function listEquipment(departmentIds?: string[]) {
  const where: Record<string, unknown> = {};

  if (departmentIds && departmentIds.length > 0) {
    where.departments = { some: { id: { in: departmentIds } } };
  }

  const equipment = await prisma.equipment.findMany({
    where,
    include: equipmentListInclude,
    orderBy: { name: "asc" },
  });

  return { data: equipment };
}

export async function searchEquipment(
  query: string,
  limit: number,
  offset: number,
) {
  const where = {
    OR: [
      { name: { contains: query, mode: "insensitive" as const } },
      { serialNumber: { contains: query, mode: "insensitive" as const } },
      { modelName: { contains: query, mode: "insensitive" as const } },
      {
        manufacturer: {
          name: { contains: query, mode: "insensitive" as const },
        },
      },
      {
        equipmentType: {
          name: { contains: query, mode: "insensitive" as const },
        },
      },
      {
        location: {
          name: { contains: query, mode: "insensitive" as const },
        },
      },
    ],
  };

  const result = await paginatedQuery(prisma.equipment, {
    where,
    include: {
      equipmentType: true,
      manufacturer: true,
      createdBy: {
        select: { id: true, firstName: true, lastName: true, email: true },
      },
      departments: true,
      location: true,
    },
    orderBy: { createdAt: "desc" },
    take: limit,
    skip: offset,
  });

  return { data: result.data, meta: result.meta };
}

export async function getNearbyEquipment(
  lat: number,
  lon: number,
  maxResults: number,
) {
  const equipment = await prisma.equipment.findMany({
    include: equipmentListInclude,
  });

  return { data: sortByDistance(equipment, lat, lon, maxResults) };
}

export async function getEquipmentById(id: string, ctx?: FilterContext) {
  const pinWhere = {
    equipmentId: id,
    deletedAt: null,
    completion: null,
    status: { not: "CANCELLED" as const },
  };

  const [equipment, pinsCount] = await Promise.all([
    prisma.equipment.findFirst({
      where: { id },
      include: equipmentDetailInclude,
    }),
    prisma.pin.count({
      where: ctx ? { AND: [pinWhere, buildVisibility(ctx)] } : pinWhere,
    }),
  ]);

  if (!equipment) {
    throw Boom.notFound("Equipment not found");
  }

  return { data: { ...equipment, pinsCount } };
}

export async function getEquipmentInventory(
  id: string,
  limit: number,
  offset: number,
) {
  const equipment = await prisma.equipment.findFirst({
    where: { id },
    select: { id: true },
  });

  if (!equipment) {
    throw Boom.notFound("Equipment not found");
  }

  const [inventory, totalCount] = await Promise.all([
    prisma.inventory.findMany({
      where: { equipmentId: id },
      include: inventoryInclude,
      orderBy: { createdAt: "desc" },
      take: limit,
      skip: offset,
    }),
    prisma.inventory.count({ where: { equipmentId: id } }),
  ]);

  return { data: inventory, meta: { totalCount } };
}

type CreateEquipmentInput = CreateEquipmentRequest;

export async function createEquipment(
  input: CreateEquipmentInput,
  createdById: string,
) {
  const {
    mediaIds,
    mappedinLocationId,
    installDate,
    endOfLifeDate,
    condition,
    departmentIds,
    ...data
  } = input;

  let locationId = null;

  if (mappedinLocationId) {
    const location = await prisma.locations.findFirst({
      where: { mappedinLocationId, deletedAt: null },
    });
    if (location) {
      locationId = location.id;
    }
  }

  const equipment = await prisma.$transaction(async (tx) => {
    const created = await tx.equipment.create({
      data: {
        ...data,
        installDate: installDate ? new Date(installDate) : null,
        endOfLifeDate: endOfLifeDate ? new Date(endOfLifeDate) : null,
        condition: condition || "GOOD",
        locationId,
        createdById,
        tenantId: getTenantId(),
        media:
          mediaIds && mediaIds.length > 0
            ? { connect: mediaIds.map((id) => ({ id })) }
            : undefined,
        departments:
          departmentIds && departmentIds.length > 0
            ? { connect: departmentIds.map((id) => ({ id })) }
            : undefined,
      },
      include: equipmentDetailInclude,
    });

    await createEquipmentLog(tx, {
      action: "CREATED",
      equipmentId: created.id,
      tenantId: created.tenantId!,
      performedById: createdById,
    });

    return created;
  });

  return { data: equipment };
}

type UpdateEquipmentInput = UpdateEquipmentRequest;

export async function updateEquipment(
  id: string,
  input: UpdateEquipmentInput,
  performedById: string,
) {
  const {
    mappedinLocationId,
    levelId,
    installDate,
    endOfLifeDate,
    departmentIds,
    ...rest
  } = input;

  const currentEquipment = await prisma.equipment.findFirst({
    where: { id },
    include: {
      equipmentType: true,
      manufacturer: true,
      location: true,
      departments: true,
    },
  });

  if (!currentEquipment) {
    throw Boom.notFound("Equipment not found");
  }

  const data: Record<string, unknown> = {
    ...rest,
    ...(installDate !== undefined && {
      installDate: installDate ? new Date(installDate) : null,
    }),
    ...(endOfLifeDate !== undefined && {
      endOfLifeDate: endOfLifeDate ? new Date(endOfLifeDate) : null,
    }),
  };

  if ("coordinates" in input || "mappedinLocationId" in input) {
    if (mappedinLocationId) {
      const location = await prisma.locations.findFirst({
        where: { mappedinLocationId, deletedAt: null },
      });
      if (location) {
        data.locationId = location.id;
      }
    } else {
      data.locationId = null;
    }
  }

  if (levelId !== undefined) {
    data.levelId = levelId;
  }

  if (departmentIds !== undefined) {
    data.departments = { set: departmentIds.map((id) => ({ id })) };
  }

  const equipment = await prisma.$transaction(async (tx) => {
    const updated = await tx.equipment.update({
      where: { id },
      data,
      include: {
        ...equipmentListInclude,
        equipmentType: true,
        manufacturer: true,
      },
    });

    const oldRaw: Record<string, string | null> = {
      name: currentEquipment.name,
      equipmentType: currentEquipment.equipmentType?.name ?? null,
      serialNumber: currentEquipment.serialNumber,
      model: currentEquipment.modelName,
      manufacturer: currentEquipment.manufacturer?.name ?? null,
      condition: currentEquipment.condition,
      capitalCost: currentEquipment.capitalCost
        ? String(currentEquipment.capitalCost)
        : null,
      location: currentEquipment.location?.name ?? null,
      departments: sortedDepartmentNames(currentEquipment.departments),
      installDate: currentEquipment.installDate
        ? currentEquipment.installDate.toISOString()
        : null,
      endOfLifeDate: currentEquipment.endOfLifeDate
        ? currentEquipment.endOfLifeDate.toISOString()
        : null,
    };

    const newRaw: Record<string, string | null> = {
      name: updated.name,
      equipmentType: updated.equipmentType?.name ?? null,
      serialNumber: updated.serialNumber,
      model: updated.modelName,
      manufacturer: updated.manufacturer?.name ?? null,
      condition: updated.condition,
      capitalCost: updated.capitalCost ? String(updated.capitalCost) : null,
      location: updated.location?.name ?? null,
      departments: sortedDepartmentNames(updated.departments),
      installDate: updated.installDate
        ? updated.installDate.toISOString()
        : null,
      endOfLifeDate: updated.endOfLifeDate
        ? updated.endOfLifeDate.toISOString()
        : null,
    };

    const logPromises = Object.keys(oldRaw).map((field) => {
      const oldVal = oldRaw[field] ?? "Null";
      const newVal = newRaw[field] ?? "Null";

      if (oldVal !== newVal) {
        return createEquipmentLog(tx, {
          action: "EDITED",
          equipmentId: id,
          tenantId: currentEquipment.tenantId!,
          performedById,
          updatedFieldName: field,
          oldValue: oldVal,
          newValue: newVal,
        });
      }
    });

    await Promise.all(logPromises.filter(Boolean));

    return updated;
  });

  return { data: equipment };
}

export async function updateCondition(
  id: string,
  condition: EquipmentCondition,
  notes: string | undefined,
  userId: string,
) {
  const existing = await prisma.equipment.findFirst({
    where: { id },
    select: {
      id: true,
      name: true,
      condition: true,
      tenantId: true,
    },
  });

  if (!existing) {
    throw Boom.notFound("Equipment not found");
  }

  if (existing.condition === condition) {
    throw Boom.badRequest("Condition is already set to this value");
  }

  const conditionLabels: Record<string, string> = {
    EXCELLENT: "Excellent",
    GOOD: "Good",
    POOR: "Poor",
    OUT_OF_SERVICE: "Out of Service",
  };

  const equipment = await prisma.$transaction(async (tx) => {
    const updated = await tx.equipment.update({
      where: { id },
      data: { condition },
      include: equipmentListInclude,
    });

    await createEquipmentLog(tx, {
      action: "CONDITION_CHANGED",
      equipmentId: id,
      tenantId: existing.tenantId!,
      performedById: userId,
      updatedFieldName: "condition",
      oldValue: conditionLabels[existing.condition],
      newValue: conditionLabels[condition],
    });

    if (notes) {
      await tx.note.create({
        data: {
          equipmentId: id,
          userId: userId,
          content: `[Condition update] ${notes}`,
          tenantId: existing.tenantId!,
        },
      });
    }

    return updated;
  });

  return { data: equipment };
}

export async function deleteEquipment(id: string, performedById: string) {
  const equipment = await prisma.equipment.findFirst({
    where: { id },
    select: {
      tenantId: true,
      media: { select: { id: true } },
    },
  });

  if (!equipment) {
    throw Boom.notFound("Equipment not found");
  }

  const mediaIds = equipment.media.map((m) => m.id);
  const deletedAt = new Date();

  await prisma.$transaction(async (tx) => {
    await createEquipmentLog(tx, {
      action: "DELETED",
      equipmentId: id,
      tenantId: equipment.tenantId!,
      performedById,
    });

    if (mediaIds.length) {
      await tx.media.updateMany({
        where: { id: { in: mediaIds } },
        data: { deletedAt },
      });
    }
    await tx.pinRecurrence.updateMany({
      where: { equipmentId: id },
      data: { equipmentId: null },
    });
    await tx.equipment.update({
      where: { id },
      data: { deletedAt },
    });
  });
}

export async function getEquipmentLogs(
  equipmentId: string,
  limit: number,
  offset: number,
) {
  const equipment = await prisma.equipment.findFirst({
    where: { id: equipmentId },
    select: { id: true },
  });

  if (!equipment) {
    throw Boom.notFound("Equipment not found");
  }

  const [logs, totalCount] = await Promise.all([
    prisma.equipmentLog.findMany({
      where: { equipmentId },
      include: equipmentLogInclude,
      orderBy: { createdAt: "desc" },
      take: limit,
      skip: offset,
    }),
    prisma.equipmentLog.count({ where: { equipmentId } }),
  ]);

  return { data: logs, meta: { totalCount } };
}
