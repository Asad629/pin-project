import { CANCELLED } from "@/features/pins/constants/pinConstants";
import type { RequestContext } from "@/middleware/withAuth";
import prisma from "@pin/database";
import type { Prisma } from "@pin/database/generated/client";
import { subDays } from "date-fns";
import type { OwnershipCounts, PinFiltersParams } from "../types/pinFilters";

export type FilterContext = Pick<
  RequestContext,
  "userId" | "departmentIds" | "scope"
>;

export function buildWhereClause(
  ctx: FilterContext,
  filters: PinFiltersParams,
): Prisma.PinWhereInput {
  const ownershipFilter = buildOwnership(ctx, filters);
  const conditions: Prisma.PinWhereInput[] = [
    { deletedAt: null },
    buildVisibility(ctx),
    ownershipFilter,
    buildStatus(filters),
    buildCompletion(filters.isCompleted),
    ...buildTypeFilters(ctx, filters),
  ];

  if (filters.priority) {
    conditions.push(buildPriority(filters.priority));
  }

  if (filters.levelId) {
    conditions.push({ levelId: filters.levelId });
  }

  if (filters.createdAfter || filters.createdBefore) {
    conditions.push(
      buildDateRange(filters.createdAfter, filters.createdBefore),
    );
  }

  if (filters.reportedById) {
    conditions.push({ reportedById: filters.reportedById });
  }

  if (filters.assigneeId) {
    conditions.push({ assigneeId: filters.assigneeId });
  }

  return { AND: conditions };
}

export function buildDateRange(
  createdAfter?: string,
  createdBefore?: string,
): Prisma.PinWhereInput {
  const createdAtFilter: Prisma.DateTimeFilter = {};

  if (createdAfter) {
    createdAtFilter.gte = new Date(createdAfter);
  }

  if (createdBefore) {
    createdAtFilter.lte = new Date(createdBefore);
  }

  return { createdAt: createdAtFilter };
}

export function buildVisibility(ctx: FilterContext): Prisma.PinWhereInput {
  const personalBranches: Prisma.PinWhereInput[] = [
    { assigneeId: ctx.userId },
    { reportedById: ctx.userId },
    { followers: { some: { id: ctx.userId } } },
  ];

  if (ctx.scope === "OWN") {
    return { OR: personalBranches };
  }

  const scopeBranch: Prisma.PinWhereInput =
    ctx.scope === "ALL"
      ? { isPrivate: false }
      : { departmentId: { in: ctx.departmentIds }, isPrivate: false };

  return { OR: [scopeBranch, ...personalBranches] };
}

function hasPersonalFilter(filters: PinFiltersParams): boolean {
  return !!(filters.isCreated || filters.isPrivate);
}

function buildOwnership(
  ctx: FilterContext,
  filters: PinFiltersParams,
): Prisma.PinWhereInput {
  if (hasPersonalFilter(filters)) return {};

  switch (filters.ownership) {
    case "assigned":
      return { assigneeId: ctx.userId };
    case "following":
      return { followers: { some: { id: ctx.userId } } };
    case "unassigned": {
      if (ctx.scope === "OWN") return { id: { in: [] } };
      const deptIds = filters.departmentIds?.length
        ? filters.departmentIds
        : ctx.departmentIds;
      if (ctx.scope === "ALL" && deptIds.length === 0) {
        return { assigneeId: null };
      }
      return { assigneeId: null, departmentId: { in: deptIds } };
    }
    case "team": {
      if (ctx.scope === "OWN") return { id: { in: [] } };
      const deptIds = filters.departmentIds?.length
        ? filters.departmentIds
        : ctx.departmentIds;
      if (ctx.scope === "ALL" && deptIds.length === 0) return {};
      return { departmentId: { in: deptIds } };
    }
    case "overview": {
      if (ctx.scope === "OWN") return { id: { in: [] } };
      if (ctx.scope === "ALL" && ctx.departmentIds.length === 0) return {};
      return { departmentId: { in: ctx.departmentIds } };
    }
    default:
      return {};
  }
}

function buildStatus(filters: PinFiltersParams): Prisma.PinWhereInput {
  if (filters.status) {
    return { status: filters.status as any };
  }

  if (!filters.isCompleted) {
    return { status: { not: CANCELLED } };
  }

  return {};
}

function buildPriority(priority: string): Prisma.PinWhereInput {
  const now = new Date();

  switch (priority) {
    case "PRIORITY":
      return { urgent: true };
    case "OVERDUE":
      return {
        dueDateTime: { lt: now },
        completion: null,
        status: { not: CANCELLED },
      };
    case "DUE_SOON":
      return {
        dueDateTime: { not: null },
        completion: null,
        status: { not: CANCELLED },
      };
    default:
      return {};
  }
}

function buildTypeFilters(
  ctx: FilterContext,
  filters: PinFiltersParams,
): Prisma.PinWhereInput[] {
  const conditions: Prisma.PinWhereInput[] = [];

  if (filters.isPrivate) {
    conditions.push({ isPrivate: true });
  }

  if (filters.isRecurring) {
    const recurringCondition: Prisma.PinWhereInput = {
      recurrenceId: { not: null },
    };

    if (filters.recurrenceFrequency) {
      recurringCondition.recurrence = {
        frequency: filters.recurrenceFrequency,
      };
    }

    conditions.push(recurringCondition);
  }

  if (filters.isPaused) {
    conditions.push({
      recurrence: { pausedAt: { not: null } },
    });
  }

  if (filters.isOneTime) {
    conditions.push({ recurrenceId: null });
  }

  if (filters.isCreated) {
    conditions.push({ reportedById: ctx.userId });
  }

  return conditions;
}

function buildCompletion(isCompleted?: boolean): Prisma.PinWhereInput {
  if (isCompleted) {
    const thirtyDaysAgo = subDays(new Date(), 30);
    return {
      completion: {
        completedAt: { gte: thirtyDaysAgo },
      },
    };
  }
  return { completion: null };
}

export async function buildOwnershipCounts(
  ctx: FilterContext,
  filters: PinFiltersParams,
): Promise<OwnershipCounts> {
  const sharedConditions: Prisma.PinWhereInput[] = [
    { deletedAt: null },
    buildCompletion(filters.isCompleted),
    buildVisibility(ctx),
    filters.status ? buildStatus(filters) : { status: { not: CANCELLED } },
    ...(filters.priority ? [buildPriority(filters.priority)] : []),
    ...buildTypeFilters(ctx, filters),
    ...(filters.levelId ? [{ levelId: filters.levelId }] : []),
    ...(filters.createdAfter || filters.createdBefore
      ? [buildDateRange(filters.createdAfter, filters.createdBefore)]
      : []),
  ];

  if (ctx.scope === "OWN") {
    const base: Prisma.PinWhereInput = { AND: sharedConditions };
    const [assigned, following, created] = await Promise.all([
      prisma.pin.count({
        where: { AND: [base, { assigneeId: ctx.userId }] },
      }),
      prisma.pin.count({
        where: {
          AND: [base, { followers: { some: { id: ctx.userId } } }],
        },
      }),
      prisma.pin.count({
        where: { AND: [base, { reportedById: ctx.userId }] },
      }),
    ]);
    return { assigned, following, created, unassigned: 0, team: 0 };
  }

  const deptFilter = filters.departmentIds?.length
    ? filters.departmentIds
    : ctx.departmentIds;

  const buildBaseConditions = (
    includeDeptFilter: boolean,
  ): Prisma.PinWhereInput => ({
    AND: [
      ...sharedConditions,
      ...(includeDeptFilter ? [{ departmentId: { in: deptFilter } }] : []),
    ],
  });

  const base = buildBaseConditions(true);
  const baseForFollowing = buildBaseConditions(false);

  const [teamPins, following] = await Promise.all([
    prisma.pin.findMany({
      where: base,
      select: { assigneeId: true, reportedById: true },
    }),
    prisma.pin.count({
      where: {
        AND: [baseForFollowing, { followers: { some: { id: ctx.userId } } }],
      },
    }),
  ]);

  let assigned = 0;
  let created = 0;
  let unassigned = 0;
  for (const pin of teamPins) {
    if (pin.assigneeId === ctx.userId) assigned++;
    if (pin.reportedById === ctx.userId) created++;
    if (pin.assigneeId === null) unassigned++;
  }

  return { assigned, following, created, unassigned, team: teamPins.length };
}
