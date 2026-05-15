import prisma from "@pin/database";
import type { Prisma } from "@pin/database/generated/client";

import type { RequestContext } from "@/middleware/withAuth";
import type { PinFiltersParams } from "../types/pinFilters";
import type { FilterContext } from "./pinFilterBuilder";
import { buildDateRange, buildVisibility } from "./pinFilterBuilder";
import { buildGroupResponse, pinGroupListInclude } from "./pinListHandlers";

interface SearchFilters {
  createdAfter?: string;
  createdBefore?: string;
  limit?: number;
  offset?: number;
}

async function buildSearchConditions(query: string) {
  const matchingUsers = await prisma.user.findMany({
    where: {
      deletedAt: null,
      OR: [
        { firstName: { contains: query, mode: "insensitive" as const } },
        { lastName: { contains: query, mode: "insensitive" as const } },
      ],
    },
    select: { id: true },
  });

  const matchingUserIds = matchingUsers.map((u) => u.id);

  const conditions: Prisma.PinWhereInput[] = [
    { title: { contains: query, mode: "insensitive" as const } },
    { description: { contains: query, mode: "insensitive" as const } },
    { location: { name: { contains: query, mode: "insensitive" as const } } },
    { department: { name: { contains: query, mode: "insensitive" as const } } },
    { tags: { contains: query, mode: "insensitive" as const } },
  ];

  if (matchingUserIds.length > 0) {
    conditions.push({ reportedById: { in: matchingUserIds } });
    conditions.push({ assigneeId: { in: matchingUserIds } });
  }

  return { OR: conditions };
}

function buildSearchOwnership(ctx: FilterContext): Prisma.PinWhereInput {
  const personalBranches: Prisma.PinWhereInput[] = [
    { assigneeId: ctx.userId },
    { reportedById: ctx.userId },
    { followers: { some: { id: ctx.userId } } },
  ];

  if (ctx.scope === "OWN") {
    return { OR: personalBranches };
  }

  return {
    OR: [{ departmentId: { in: ctx.departmentIds } }, ...personalBranches],
  };
}

export async function searchPins(
  query: string,
  ctx: RequestContext,
  filters: SearchFilters = {},
) {
  const conditions: Prisma.PinWhereInput[] = [
    { deletedAt: null },
    buildVisibility(ctx),
    buildSearchOwnership(ctx),
  ];

  if (filters.createdAfter || filters.createdBefore) {
    conditions.push(
      buildDateRange(filters.createdAfter, filters.createdBefore),
    );
  }

  if (query.length > 0) {
    const searchConditions = await buildSearchConditions(query);
    conditions.push(searchConditions);
  }

  const where: Prisma.PinWhereInput = { AND: conditions };

  const [pins, totalCount] = await prisma.$transaction([
    prisma.pin.findMany({
      where,
      include: {
        assignee: {
          include: { departments: true },
        },
        reportedBy: {
          include: { departments: true },
        },
        department: true,
        followers: {
          include: { departments: true },
        },
        location: true,
        equipment: true,
        recurrence: true,
      },
      orderBy: { createdAt: "desc" },
      take: filters.limit ?? 20,
      skip: filters.offset ?? 0,
    }),
    prisma.pin.count({ where }),
  ]);

  return {
    data: pins.map((pin) => ({ ...pin, itemType: "pin" as const })),
    meta: { totalCount },
  };
}

export async function searchGroups(
  query: string,
  filters: Partial<PinFiltersParams> = {},
) {
  const { limit = 50, offset = 0 } = filters;

  const searchConditions: Prisma.PinGroupWhereInput =
    query.length > 0
      ? {
          OR: [
            { title: { contains: query, mode: "insensitive" as const } },
            { description: { contains: query, mode: "insensitive" as const } },
          ],
        }
      : {};

  const groups = await prisma.pinGroup.findMany({
    where: {
      deletedAt: null,
      ...searchConditions,
    },
    include: pinGroupListInclude,
    orderBy: { createdAt: "desc" },
    take: limit,
    skip: offset,
  });

  return groups.map(buildGroupResponse);
}
