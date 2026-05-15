import Boom from "@hapi/boom";

import type { Prisma } from "@pin/database/generated/client";

import { CANCELLED, COMPLETE } from "@/features/pins/constants/pinConstants";
import { getTenant } from "@/lib/tenantContext";
import { pinListInclude } from "@/utils/commonIncludes";
import prisma from "@pin/database";
import { calculateProjectedOccurrences } from "./calculations";
import { getAnchorDay } from "./date-helpers";
import type { GetSeriesInstancesParams } from "./types";
import { toSchedulingContext } from "./types";

const DEFAULT_LIMIT = 10;

type InstanceFilter = GetSeriesInstancesParams["filter"];

export const calculateInstanceCounts = (
  statusCounts: Array<{ status: string; _count: number }>,
  overdueCount: number,
) => {
  const statusCountMap = Object.fromEntries(
    statusCounts.map((s) => [s.status, s._count]),
  );
  const todoAndInProgress =
    (statusCountMap["TODO"] || 0) + (statusCountMap["IN_PROGRESS"] || 0);

  return {
    active: Math.max(0, todoAndInProgress - overdueCount),
    overdue: overdueCount,
    completed: statusCountMap[COMPLETE] || 0,
    cancelled: statusCountMap[CANCELLED] || 0,
  };
};

export const buildInstanceFilterWhere = (
  filter: InstanceFilter,
  now: Date,
): {
  where: Prisma.PinWhereInput;
  orderBy: Prisma.PinOrderByWithRelationInput;
} => {
  const where: Prisma.PinWhereInput = {};
  let orderBy: Prisma.PinOrderByWithRelationInput = { dueDateTime: "desc" };

  switch (filter) {
    case "active":
      where.OR = [
        { status: "TODO", dueDateTime: { gte: now } },
        { status: "TODO", dueDateTime: null },
        { status: "IN_PROGRESS", dueDateTime: { gte: now } },
        { status: "IN_PROGRESS", dueDateTime: null },
      ];
      orderBy = { dueDateTime: "asc" };
      break;
    case "overdue":
      where.status = { in: ["TODO", "IN_PROGRESS"] };
      where.dueDateTime = { lt: now };
      break;
    case "completed":
      where.status = COMPLETE;
      break;
    case "cancelled":
      where.status = CANCELLED;
      break;
  }

  return { where, orderBy };
};

export const getSeriesInstances = async ({
  recurrenceId,
  filter,
  limit = DEFAULT_LIMIT,
  offset = 0,
}: GetSeriesInstancesParams) => {
  const tenant = getTenant();
  const recurrenceData = await prisma.pinRecurrence.findFirst({
    where: { id: recurrenceId },
  });

  if (!recurrenceData) {
    throw Boom.notFound("Recurring pin not found");
  }

  const now = new Date();

  const [statusCounts, overdueCount] = await prisma.$transaction([
    prisma.pin.groupBy({
      by: ["status"],
      where: { recurrenceId, deletedAt: null },
      _count: true,
    }),
    prisma.pin.count({
      where: {
        recurrenceId,
        deletedAt: null,
        status: { in: ["TODO", "IN_PROGRESS"] },
        dueDateTime: { lt: now },
      },
    }),
  ]);

  const counts = calculateInstanceCounts(statusCounts, overdueCount);

  const scheduling = toSchedulingContext(recurrenceData);
  const timezone = tenant.timezone;
  const anchorDay = getAnchorDay(recurrenceData, timezone);
  const isPaused = !!recurrenceData.pausedAt;
  const scheduledProjections = isPaused
    ? []
    : calculateProjectedOccurrences(
        {
          frequency: recurrenceData.frequency,
          nextOccurrence: recurrenceData.nextOccurrence,
          endDateTime: recurrenceData.endDateTime,
          timezone,
          scheduling,
          anchorDay,
        },
        Math.max(limit, 10),
      );

  if (filter === "scheduled") {
    const sliced = scheduledProjections.slice(offset, offset + limit + 1);
    const hasMore = sliced.length > limit;
    const projections = sliced.slice(0, limit);

    return {
      recurrence: recurrenceData,
      occurrences: [],
      projections: projections.map((p) => ({
        date: p.date.toISOString(),
        dueDate: p.dueDate.toISOString(),
      })),
      counts,
      hasMore,
    };
  }

  const { where: filterWhere, orderBy } = buildInstanceFilterWhere(filter, now);

  const occurrences = await prisma.pin.findMany({
    where: { recurrenceId, deletedAt: null, ...filterWhere },
    skip: offset,
    take: limit + 1,
    include: pinListInclude,
    orderBy,
  });

  const hasMore = occurrences.length > limit;

  return {
    recurrence: recurrenceData,
    occurrences: occurrences.slice(0, limit),
    counts,
    hasMore,
  };
};
