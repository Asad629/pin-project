import Boom from "@hapi/boom";

import type { FilterContext } from "@/features/pins/services/pinFilterBuilder";
import { getTenant, getTenantId } from "@/lib/tenantContext";
import {
  departmentSelect,
  seriesDetailInclude,
  seriesListInclude,
  userReferenceSelect,
} from "@/utils/commonIncludes";
import prisma from "@pin/database";
import type { Prisma } from "@pin/database/generated/client";
import { calculateProjectedOccurrences } from "./calculations";
import { getAnchorDay } from "./date-helpers";
import { calculateInstanceCounts } from "./instances";
import { getLatestChild } from "./operations";
import { toSchedulingContext } from "./types";

function buildSeriesVisibility(
  ctx: FilterContext,
): Prisma.PinRecurrenceWhereInput {
  return {
    OR: [
      { departmentId: { in: ctx.departmentIds } },
      { assigneeId: ctx.userId },
      { followers: { some: { userId: ctx.userId } } },
    ],
  };
}

export interface ListSeriesFilters {
  active?: boolean;
  status?: string[];
  frequency?: string[];
  departmentId?: string[];
  search?: string;
  limit?: number;
  offset?: number;
}

export const listSeries = async (
  filters: ListSeriesFilters = {},
  ctx: FilterContext,
) => {
  const {
    active,
    status,
    frequency,
    departmentId,
    search,
    limit = 50,
    offset = 0,
  } = filters;

  const where: Prisma.PinRecurrenceWhereInput = {
    deletedAt: null,
    AND: [buildSeriesVisibility(ctx)],
  };
  if (active !== undefined) where.active = active;
  if (status && status.length > 0) {
    const statusConditions: Prisma.PinRecurrenceWhereInput[] = [];
    for (const s of status) {
      if (s === "active") {
        statusConditions.push({
          active: true,
          pausedAt: null,
          OR: [{ endDateTime: null }, { endDateTime: { gt: new Date() } }],
        });
      } else if (s === "paused") {
        statusConditions.push({ pausedAt: { not: null } });
      } else if (s === "ended") {
        statusConditions.push({
          OR: [
            { active: false },
            { endDateTime: { not: null, lte: new Date() } },
          ],
        });
      }
    }
    if (statusConditions.length > 0) {
      (where.AND as Prisma.PinRecurrenceWhereInput[]).push({
        OR: statusConditions,
      });
    }
  }
  if (frequency && frequency.length > 0) {
    where.frequency = {
      in: frequency as Prisma.EnumRecurrenceFrequencyFilter["in"],
    };
  }
  if (departmentId && departmentId.length > 0) {
    (where.AND as Prisma.PinRecurrenceWhereInput[]).push({
      OR: [
        { departmentId: { in: departmentId } },
        { assigneeId: ctx.userId },
        { followers: { some: { userId: ctx.userId } } },
      ],
    });
  }
  if (search) {
    (where.AND as Prisma.PinRecurrenceWhereInput[]).push({
      title: { contains: search, mode: "insensitive" },
    });
  }

  const [series, totalCount] = await Promise.all([
    prisma.pinRecurrence.findMany({
      where,
      include: seriesListInclude,
      orderBy: [{ active: "desc" }, { nextOccurrence: "asc" }],
      take: limit,
      skip: offset,
    }),
    prisma.pinRecurrence.count({ where }),
  ]);

  return {
    data: series.map((s) => ({
      ...s,
      occurrenceCount: s._count.occurrences,
      _count: undefined,
    })),
    totalCount,
  };
};

export const getSeriesDetails = async (recurrenceId: string) => {
  const [recurrence, referencePin, statusCounts, overdueCount] =
    await Promise.all([
      prisma.pinRecurrence.findFirst({
        where: { id: recurrenceId, deletedAt: null },
        include: seriesDetailInclude,
      }),
      getLatestChild(recurrenceId),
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
          dueDateTime: { lt: new Date() },
        },
      }),
    ]);

  if (!recurrence) throw Boom.notFound("Recurring pin not found");

  return {
    ...recurrence,
    occurrenceCount: recurrence._count.occurrences,
    instanceCounts: calculateInstanceCounts(statusCounts, overdueCount),
    _count: undefined,
    referencePinId: referencePin?.id ?? null,
    latestInstance: referencePin ?? null,
  };
};

export interface UpdateSeriesTemplateData {
  title?: string;
  description?: string | null;
  assigneeId?: string | null;
  departmentId?: string | null;
  locationId?: string | null;
  equipmentId?: string | null;
  urgent?: boolean;
  isPrivate?: boolean;
  coordinates?: string | null;
  levelId?: string | null;
  mappedinLocationId?: string | null;
  followerIds?: string[];
  checklistItems?: string[];
  formFields?: { name: string; position: number; required: boolean }[];
}

export const updateSeriesTemplate = async (
  recurrenceId: string,
  data: UpdateSeriesTemplateData,
) => {
  const recurrence = await prisma.pinRecurrence.findFirst({
    where: { id: recurrenceId, deletedAt: null },
  });

  if (!recurrence) throw Boom.notFound("Recurring pin not found");

  const { followerIds, checklistItems, formFields, ...scalarData } = data;

  const operations: Prisma.PrismaPromise<unknown>[] = [];

  if (Object.keys(scalarData).length > 0) {
    operations.push(
      prisma.pinRecurrence.update({
        where: { id: recurrenceId },
        data: scalarData,
      }),
    );
  }

  const tenantId = getTenantId();

  if (followerIds !== undefined) {
    operations.push(
      prisma.recurrenceFollower.deleteMany({ where: { recurrenceId } }),
      prisma.recurrenceFollower.createMany({
        data: followerIds.map((userId) => ({ recurrenceId, userId, tenantId })),
      }),
    );
  }

  if (checklistItems !== undefined) {
    operations.push(
      prisma.recurrenceChecklistItem.deleteMany({ where: { recurrenceId } }),
      prisma.recurrenceChecklistItem.createMany({
        data: checklistItems.map((text, position) => ({
          recurrenceId,
          tenantId,
          text,
          position,
        })),
      }),
    );
  }

  if (formFields !== undefined) {
    operations.push(
      prisma.recurrenceFormField.deleteMany({ where: { recurrenceId } }),
      prisma.recurrenceFormField.createMany({
        data: formFields.map((f) => ({
          recurrenceId,
          tenantId,
          name: f.name,
          position: f.position,
          required: f.required,
        })),
      }),
    );
  }

  if (operations.length > 0) {
    await prisma.$transaction(operations);
  }

  return getSeriesDetails(recurrenceId);
};

export const updateSeriesFollowers = async (
  recurrenceId: string,
  followerIds: string[],
) => {
  const recurrence = await prisma.pinRecurrence.findFirst({
    where: { id: recurrenceId, deletedAt: null },
  });

  if (!recurrence) throw Boom.notFound("Recurring pin not found");

  const tenantId = getTenantId();

  await prisma.$transaction([
    prisma.recurrenceFollower.deleteMany({
      where: { recurrenceId },
    }),
    prisma.recurrenceFollower.createMany({
      data: followerIds.map((userId) => ({
        recurrenceId,
        userId,
        tenantId,
      })),
    }),
  ]);

  return getSeriesDetails(recurrenceId);
};

export interface TimelineFilters {
  frequency?: string[];
  departmentId?: string[];
}

export const getSeriesTimeline = async (
  ctx: FilterContext,
  filters: TimelineFilters = {},
) => {
  const tenant = getTenant();
  const { frequency, departmentId } = filters;

  const where: Prisma.PinRecurrenceWhereInput = {
    active: true,
    pausedAt: null,
    deletedAt: null,
    AND: [buildSeriesVisibility(ctx)],
  };
  if (frequency && frequency.length > 0) {
    where.frequency = {
      in: frequency as Prisma.EnumRecurrenceFrequencyFilter["in"],
    };
  }
  if (departmentId && departmentId.length > 0) {
    (where.AND as Prisma.PinRecurrenceWhereInput[]).push({
      OR: [
        { departmentId: { in: departmentId } },
        { assigneeId: ctx.userId },
        { followers: { some: { userId: ctx.userId } } },
      ],
    });
  }

  const activeRecurrences = await prisma.pinRecurrence.findMany({
    where,
    include: {
      assignee: userReferenceSelect,
      department: departmentSelect,
    },
  });

  const timelineEntries = activeRecurrences.flatMap((recurrence) => {
    const timezone = tenant.timezone;
    const scheduling = toSchedulingContext(recurrence);
    const anchorDay = getAnchorDay(recurrence, timezone);

    const projections = calculateProjectedOccurrences(
      {
        frequency: recurrence.frequency,
        nextOccurrence: recurrence.nextOccurrence,
        endDateTime: recurrence.endDateTime,
        timezone,
        scheduling,
        anchorDay,
      },
      1,
    );

    return projections.map((p) => ({
      date: p.date.toISOString(),
      dueDate: p.dueDate.toISOString(),
      recurrenceId: recurrence.id,
      title: recurrence.title,
      frequency: recurrence.frequency,
      locationId: recurrence.locationId,
      departmentId: recurrence.departmentId,
      assigneeId: recurrence.assigneeId,
      assignee: recurrence.assignee,
      department: recurrence.department,
    }));
  });

  timelineEntries.sort(
    (a, b) => new Date(a.date).getTime() - new Date(b.date).getTime(),
  );

  return timelineEntries;
};
