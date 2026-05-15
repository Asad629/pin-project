import { pinListInclude } from "@/utils/commonIncludes";
import type { Response } from "express";
import { INACTIVE_STATUSES } from "../constants/pinConstants";
import type { PinFiltersParams } from "../types/pinFilters";
import {
  buildOwnershipCounts,
  buildWhereClause,
  type FilterContext,
} from "./pinFilterBuilder";
import { getSeriesInstanceCounts } from "./seriesCount";

export const pinGroupListInclude = {
  createdBy: { select: { id: true, firstName: true, lastName: true } },
  pins: {
    where: {
      deletedAt: null,
      status: { notIn: INACTIVE_STATUSES },
    },
    orderBy: { createdAt: "desc" as const },
    take: 3,
    select: { id: true, title: true, createdAt: true },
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
};

export function buildGroupResponse(group: any) {
  return {
    id: group.id,
    title: group.title,
    description: group.description,
    createdAt: group.createdAt,
    createdBy: group.createdBy,
    pinCount: group._count.pins,
    previewPins: group.pins.map((p: any) => ({
      id: p.id,
      title: p.title,
      createdAt: p.createdAt,
    })),
    itemType: "group" as const,
  };
}

interface HandlerContext {
  prisma: any;
  filterCtx: FilterContext;
  filters: PinFiltersParams;
}

export async function handleNonActiveList(ctx: HandlerContext, res: Response) {
  const { prisma, filterCtx, filters } = ctx;
  const whereClause = buildWhereClause(filterCtx, filters);

  const [pins, totalCount, counts] = await Promise.all([
    prisma.pin.findMany({
      where: whereClause,
      include: pinListInclude,
      orderBy: filters.isCompleted
        ? { completion: { completedAt: "desc" } }
        : { createdAt: "desc" },
      ...(filters.limit &&
        filters.limit > 0 && {
          take: filters.limit,
          skip: filters.offset ?? 0,
        }),
    }),
    prisma.pin.count({ where: whereClause }),
    buildOwnershipCounts(filterCtx, filters),
  ]);

  return res.json({
    data: pins.map((pin: any) => ({ ...pin, itemType: "pin" as const })),
    meta: { totalCount, counts },
  });
}

export async function handleSimplePinList(ctx: HandlerContext, res: Response) {
  const { prisma, filterCtx, filters } = ctx;
  const whereClause = buildWhereClause(filterCtx, filters);

  const [pins, totalCount, counts] = await Promise.all([
    prisma.pin.findMany({
      where: whereClause,
      include: pinListInclude,
      orderBy: { createdAt: "desc" },
      ...(filters.limit &&
        filters.limit > 0 && {
          take: filters.limit,
          skip: filters.offset ?? 0,
        }),
    }),
    prisma.pin.count({ where: whereClause }),
    buildOwnershipCounts(filterCtx, filters),
  ]);

  return res.json({
    data: pins.map((pin: any) => ({ ...pin, itemType: "pin" as const })),
    meta: { totalCount, counts },
  });
}

export async function handleMixedFeed(ctx: HandlerContext, res: Response) {
  const { prisma, filterCtx, filters } = ctx;
  const whereClause = buildWhereClause(filterCtx, filters);

  // 1. Fetch ungrouped pins (lightweight) and groups with preview pins
  const [ungroupedPins, allGroups, counts] = await Promise.all([
    fetchUngroupedPinRefs(prisma, whereClause),
    fetchGroupsWithPins(prisma, whereClause),
    buildOwnershipCounts(filterCtx, filters),
  ]);

  const ungroupedCount = ungroupedPins.length;

  // 2. Filter to groups that have matching pins
  const activeGroups = allGroups.filter((g: any) => g._count.pins > 0);

  // 3. Merge into single sorted feed
  const feed = buildSortedFeed(ungroupedPins, activeGroups);

  // 4. Paginate
  const { limit = 0, offset = 0 } = filters;
  const page = limit > 0 ? feed.slice(offset, offset + limit) : feed;

  // 5. Hydrate pins with full data (only for current page)
  const pinIds = page.filter((i) => i.type === "pin").map((i) => i.id);
  const pinsMap = await fetchPinsByIds(prisma, pinIds);
  const seriesCounts = await getSeriesInstanceCounts(prisma, [
    ...pinsMap.values(),
  ]);

  // 6. Build response
  const data = page.map((item) => {
    if (item.type === "pin") {
      return buildPinResponse(pinsMap.get(item.id)!, seriesCounts);
    }
    return buildGroupResponse(item.group);
  });

  const groupedPinCount = activeGroups.reduce(
    (sum: number, g: any) => sum + g._count.pins,
    0,
  );

  return res.json({
    data: data,
    meta: {
      totalCount: ungroupedCount + groupedPinCount,
      feedCount: feed.length,
      pinCount: ungroupedCount,
      groupCount: activeGroups.length,
      counts,
    },
  });
}

async function fetchUngroupedPinRefs(prisma: any, whereClause: any) {
  return prisma.pin.findMany({
    where: { AND: [whereClause, { groupId: null }] },
    select: { id: true, createdAt: true },
    orderBy: { createdAt: "desc" },
  });
}

async function fetchGroupsWithPins(prisma: any, whereClause: any) {
  return prisma.pinGroup.findMany({
    where: { deletedAt: null },
    include: {
      createdBy: { select: { id: true, firstName: true, lastName: true } },
      pins: {
        where: whereClause,
        orderBy: { createdAt: "desc" },
        take: 3,
        select: { id: true, title: true, createdAt: true },
      },
      _count: { select: { pins: { where: whereClause } } },
    },
  });
}

async function fetchPinsByIds(
  prisma: any,
  ids: string[],
): Promise<Map<string, any>> {
  if (ids.length === 0) return new Map();
  const pins = await prisma.pin.findMany({
    where: { id: { in: ids } },
    include: pinListInclude,
  });
  return new Map(pins.map((p: any) => [p.id, p]));
}

type FeedItem =
  | { type: "pin"; id: string; sortDate: Date }
  | { type: "group"; id: string; sortDate: Date; group: any };

function buildSortedFeed(pins: any[], groups: any[]): FeedItem[] {
  const pinItems: FeedItem[] = pins.map((p) => ({
    type: "pin",
    id: p.id,
    sortDate: p.createdAt,
  }));

  const groupItems: FeedItem[] = groups.map((g) => ({
    type: "group",
    id: g.id,
    sortDate: g.pins[0]?.createdAt || g.createdAt,
    group: g,
  }));

  return [...pinItems, ...groupItems].sort(
    (a, b) => b.sortDate.getTime() - a.sortDate.getTime(),
  );
}

function buildPinResponse(pin: any, seriesCounts: Record<string, number>) {
  const recurrenceId = pin.recurrenceId;
  return {
    ...pin,
    itemType: "pin" as const,
    seriesInstanceCount: recurrenceId
      ? seriesCounts[recurrenceId] || 1
      : undefined,
  };
}

export async function handleGroupsOnlyFeed(ctx: HandlerContext, res: Response) {
  const { prisma, filterCtx, filters } = ctx;
  const { limit = 20, offset = 0 } = filters;

  const [groups, totalCount, counts] = await Promise.all([
    prisma.pinGroup.findMany({
      where: { deletedAt: null },
      include: pinGroupListInclude,
      orderBy: { createdAt: "desc" },
      take: limit,
      skip: offset,
    }),
    prisma.pinGroup.count({ where: { deletedAt: null } }),
    buildOwnershipCounts(filterCtx, filters),
  ]);

  const data = groups.map(buildGroupResponse);

  return res.json({
    data: data,
    meta: {
      totalCount,
      feedCount: totalCount,
      groupCount: totalCount,
      counts,
    },
  });
}
