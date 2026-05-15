import { pinListInclude } from "@/utils/commonIncludes";
import Boom from "@hapi/boom";
import prisma from "@pin/database";
import { INACTIVE_STATUSES } from "../constants/pinConstants";
import {
  buildVisibility,
  type FilterContext,
} from "../services/pinFilterBuilder";
import type { CreatePinGroupInput, UpdatePinGroupInput } from "./types";

async function expandPinIdsWithSeries(
  tx: any,
  pinIds: string[],
): Promise<string[]> {
  const selectedPins = await tx.pin.findMany({
    where: {
      id: { in: pinIds },
      deletedAt: null,
    },
    select: { id: true, recurrenceId: true },
  });

  const recurrenceIds = [
    ...new Set(
      selectedPins
        .map((p: { recurrenceId: string | null }) => p.recurrenceId)
        .filter((id: string | null): id is string => id !== null),
    ),
  ];

  if (recurrenceIds.length === 0) {
    return pinIds;
  }

  const seriesPins = await tx.pin.findMany({
    where: {
      recurrenceId: { in: recurrenceIds },
      deletedAt: null,
    },
    select: { id: true },
  });

  const seriesPinIds = seriesPins.map((p: { id: string }) => p.id);
  return [...new Set([...pinIds, ...seriesPinIds])];
}

export async function listPinGroups(
  options: { search?: string; limit?: number; offset?: number } = {},
) {
  const { search, limit = 50, offset = 0 } = options;

  const whereClause: {
    deletedAt: null;
    title?: { contains: string; mode: "insensitive" };
  } = {
    deletedAt: null,
  };

  if (search) {
    whereClause.title = {
      contains: search,
      mode: "insensitive",
    };
  }

  const [groups, totalCount] = await Promise.all([
    prisma.pinGroup.findMany({
      where: whereClause,
      include: {
        createdBy: {
          include: { departments: true },
        },
        _count: {
          select: {
            pins: {
              where: {
                deletedAt: null,
                status: { notIn: INACTIVE_STATUSES },
              },
            },
          },
        },
      },
      orderBy: { lastActivityAt: "desc" },
      take: limit,
      skip: offset,
    }),
    prisma.pinGroup.count({ where: whereClause }),
  ]);

  if (groups.length === 0) {
    return { data: [], totalCount: 0 };
  }

  const groupsWithCounts = groups.map((group) => ({
    ...group,
    pinCount: group._count.pins,
    _count: undefined,
  }));

  return { data: groupsWithCounts, totalCount };
}

export async function getPinGroup(
  groupId: string,
  ctx: FilterContext,
  options: { limit?: number; offset?: number } = {},
) {
  const { limit = 20, offset = 0 } = options;

  const group = await prisma.pinGroup.findFirst({
    where: {
      id: groupId,
      deletedAt: null,
    },
  });

  if (!group) {
    throw Boom.notFound("Pin group not found");
  }

  const groupPinWhere = {
    groupId,
    deletedAt: null,
    status: { notIn: INACTIVE_STATUSES },
  };

  const [allPins, totalPinCount] = await Promise.all([
    prisma.pin.findMany({
      where: groupPinWhere,
      include: pinListInclude,
      orderBy: { createdAt: "desc" },
      take: limit,
      skip: offset,
    }),
    prisma.pin.count({ where: groupPinWhere }),
  ]);

  const visiblePins = await prisma.pin.findMany({
    where: {
      id: { in: allPins.map((p) => p.id) },
      ...buildVisibility(ctx),
    },
    select: { id: true },
  });
  const visibleIds = new Set(visiblePins.map((p) => p.id));

  const pins = allPins.map((pin) => {
    if (visibleIds.has(pin.id)) return pin;
    return {
      id: pin.id,
      restricted: true as const,
      title: pin.title,
      status: pin.status,
      createdAt: pin.createdAt,
      departmentId: pin.departmentId,
      department: (pin as any).department,
    };
  });

  return {
    ...group,
    pins,
    totalPinCount,
  };
}

export async function createPinGroup(
  data: CreatePinGroupInput,
  userId: string,
) {
  const group = await prisma.$transaction(async (tx: any) => {
    const newGroup = await tx.pinGroup.create({
      data: {
        title: data.title,
        description: data.description,
        createdById: userId,
      },
    });

    if (data.pinIds && data.pinIds.length > 0) {
      let expandedPinIds = data.pinIds;

      if (data.includeSeriesPins) {
        expandedPinIds = await expandPinIdsWithSeries(tx, data.pinIds);
      }

      await tx.pin.updateMany({
        where: {
          id: { in: expandedPinIds },
          deletedAt: null,
        },
        data: { groupId: newGroup.id },
      });
    }

    return tx.pinGroup.findFirst({
      where: { id: newGroup.id },
      include: {
        createdBy: {
          include: { departments: true },
        },
        _count: {
          select: {
            pins: {
              where: {
                deletedAt: null,
                status: { notIn: INACTIVE_STATUSES },
              },
            },
          },
        },
      },
    });
  });

  return group;
}

export async function updatePinGroup(
  groupId: string,
  data: UpdatePinGroupInput,
) {
  const existing = await prisma.pinGroup.findFirst({
    where: {
      id: groupId,
      deletedAt: null,
    },
  });

  if (!existing) {
    throw Boom.notFound("Pin group not found");
  }

  let addedCount = 0;
  let removedCount = 0;
  let alreadyInGroup = 0;

  await prisma.$transaction(async (tx: any) => {
    if (data.title !== undefined || data.description !== undefined) {
      await tx.pinGroup.update({
        where: { id: groupId },
        data: {
          ...(data.title !== undefined && { title: data.title }),
          ...(data.description !== undefined && {
            description: data.description,
          }),
        },
      });
    }

    if (data.addPinIds && data.addPinIds.length > 0) {
      let expandedPinIds = data.addPinIds;

      if (data.includeSeriesPins) {
        expandedPinIds = await expandPinIdsWithSeries(tx, data.addPinIds);
      }

      const existingPins = await tx.pin.findMany({
        where: {
          id: { in: expandedPinIds },
          groupId,
          deletedAt: null,
        },
        select: { id: true },
      });

      const existingPinIds = new Set(
        existingPins.map((p: { id: string }) => p.id),
      );
      const newPinIds = expandedPinIds.filter((id) => !existingPinIds.has(id));
      alreadyInGroup = existingPinIds.size;

      if (newPinIds.length > 0) {
        await tx.pin.updateMany({
          where: {
            id: { in: newPinIds },
            deletedAt: null,
          },
          data: { groupId },
        });
        addedCount = newPinIds.length;
      }
    }

    if (data.removePinIds && data.removePinIds.length > 0) {
      let expandedRemovePinIds = data.removePinIds;

      if (data.includeSeriesPins) {
        expandedRemovePinIds = await expandPinIdsWithSeries(
          tx,
          data.removePinIds,
        );
      }

      const result = await tx.pin.updateMany({
        where: {
          id: { in: expandedRemovePinIds },
          groupId,
          deletedAt: null,
        },
        data: { groupId: null },
      });
      removedCount = result.count;
    }

    if (data.removeRecurrenceIds && data.removeRecurrenceIds.length > 0) {
      const result = await tx.pin.updateMany({
        where: {
          recurrenceId: { in: data.removeRecurrenceIds },
          groupId,
          deletedAt: null,
        },
        data: { groupId: null },
      });
      removedCount += result.count;
    }
  });

  const updatedGroup = await prisma.pinGroup.findFirst({
    where: { id: groupId },
    include: {
      createdBy: {
        include: { departments: true },
      },
      _count: {
        select: {
          pins: {
            where: {
              deletedAt: null,
              status: { notIn: INACTIVE_STATUSES },
            },
          },
        },
      },
    },
  });

  return {
    group: updatedGroup,
    addedCount,
    removedCount,
    alreadyInGroup,
  };
}

export async function deletePinGroup(groupId: string) {
  const existing = await prisma.pinGroup.findFirst({
    where: {
      id: groupId,
      deletedAt: null,
    },
    include: {
      _count: {
        select: {
          pins: {
            where: {
              deletedAt: null,
              status: { notIn: INACTIVE_STATUSES },
            },
          },
        },
      },
    },
  });

  if (!existing) {
    throw Boom.notFound("Pin group not found");
  }

  if (existing._count.pins > 0) {
    throw Boom.badRequest(
      "Cannot delete group with active pins. Remove or move all pins first.",
    );
  }

  await prisma.$transaction(async (tx: any) => {
    await tx.pinRecurrence.updateMany({
      where: {
        pinGroupId: groupId,
      },
      data: { pinGroupId: null },
    });

    await tx.pinGroup.update({
      where: { id: groupId },
      data: { deletedAt: new Date() },
    });
  });
}
