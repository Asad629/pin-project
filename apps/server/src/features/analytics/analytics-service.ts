import prisma from "@pin/database";
import type { Department, User } from "@pin/database/generated/client";

type AnalyticsType = "single-instance" | "recurring";

interface AnalyticsFilters {
  dateRange?: string;
  departmentIds?: string[];
  type?: AnalyticsType;
}

interface RecurringOverviewMetrics {
  completionRate: number;
  totalPins: number;
  onTimeRate: number;
  overduePins: number;
  avgWorkDurationHours: number;
  missedPins: number;
  trends?: {
    completionRate: TrendData;
    totalPins: TrendData;
    onTimeRate: TrendData;
    overduePins: TrendData;
    avgWorkDurationHours: TrendData;
    missedPins: TrendData;
  };
}

interface FrequencyBreakdownItem {
  frequency: string;
  pinCount: number;
  onTimeRate: number;
  avgCompletionTimeHours: number;
  expectedWindowHours: number;
}

interface RecurringAnalyticsData {
  overview: RecurringOverviewMetrics;
  statusFlow: StatusFlowItem[];
  reassignmentRate: number;
  departments: DepartmentMetrics[];
  topPerformers: TopPerformer[];
  frequencyBreakdown: FrequencyBreakdownItem[];
}

const FREQUENCY_WINDOW_HOURS: Record<string, number> = {
  HOURLY: 1,
  DAILY: 24,
  WEEKLY: 168,
  MONTHLY: 720,
  BIWEEKLY: 336,
  EVERY_3_MONTHS: 2160,
  EVERY_6_MONTHS: 4320,
  YEARLY: 8760,
};

const FREQUENCY_SORT_ORDER: Record<string, number> = {
  HOURLY: 0,
  DAILY: 1,
  WEEKLY: 2,
  BIWEEKLY: 3,
  MONTHLY: 4,
  EVERY_3_MONTHS: 5,
  EVERY_6_MONTHS: 6,
  YEARLY: 7,
};

interface TrendData {
  change: number;
  period: string;
  absoluteChange?: number;
}

interface OverviewMetrics {
  completionRate: number;
  totalPins: number;
  urgentPins: number;
  overduePins: number;
  avgCompletionTimeHours: number;
  avgWorkDurationHours: number;
  trends?: {
    completionRate: TrendData;
    totalPins: TrendData;
    urgentPins: TrendData;
    overduePins: TrendData;
    avgCompletionTimeHours: TrendData;
    avgWorkDurationHours: TrendData;
  };
}

interface DepartmentMetrics extends Department {
  completionRate: number;
  completedPins: number;
  totalPins: number;
  avgResolutionTimeHours: number;
  avgWorkDurationHours: number;
}

interface TopPerformer {
  user: User;
  avgCompletionTimeHours: number;
  avgWorkDurationHours: number;
  completedPins: number;
}

interface LocationHotspot {
  location: string;
  locationId: string | null;
  pinCount: number;
  percentageOfTotal: number;
}

interface StatusFlowItem {
  status: string;
  avgTimeInStatusHours: number;
  transitionCount: number;
}

interface AnalyticsData {
  overview: OverviewMetrics;
  statusFlow: StatusFlowItem[];
  reassignmentRate: number;
  departments: DepartmentMetrics[];
  topPerformers: TopPerformer[];
  locationHotspots: LocationHotspot[];
}

function parseFilters(filters: AnalyticsFilters) {
  const where: any = { isPrivate: false, deletedAt: null };

  if (filters.dateRange) {
    const [startDate, endDate] = filters.dateRange.split(",");
    where.createdAt = {
      gte: new Date(startDate),
      lte: new Date(endDate),
    };
  }

  if (filters.departmentIds?.length) {
    where.departmentId = { in: filters.departmentIds };
  }

  if (filters.type === "single-instance") {
    where.recurrenceId = null;
  } else if (filters.type === "recurring") {
    where.recurrenceId = { not: null };
  }

  return where;
}

function calculateAvgCompletionTime(
  pins: { createdAt: Date; completion?: { completedAt: Date } | null }[],
): number {
  const completedPins = pins.filter((pin) => pin.completion?.completedAt);
  if (!completedPins.length) return 0;

  const totalTime = completedPins.reduce((sum, pin) => {
    return (
      sum +
      (new Date(pin.completion!.completedAt).getTime() -
        new Date(pin.createdAt).getTime())
    );
  }, 0);

  return (
    Math.round((totalTime / completedPins.length / (1000 * 60 * 60)) * 10) / 10
  );
}

function calculateAvgWorkDurationFromCompletions(
  completions: { totalTimeMinutes: number | null }[],
): number {
  if (!completions.length) return 0;

  const validTimes = completions
    .map((completion) => completion.totalTimeMinutes || 0)
    .filter((time) => time > 0);

  if (!validTimes.length) return 0;

  const totalMinutes = validTimes.reduce((sum, minutes) => sum + minutes, 0);
  const avgMinutes = totalMinutes / validTimes.length;

  return Math.round((avgMinutes / 60) * 10) / 10;
}

function calculateCompletionRate(completed: number, total: number): number {
  return total > 0 ? Math.round((completed / total) * 100) : 0;
}

function calculatePreviousPeriod(
  dateRange?: string,
): { startDate: Date; endDate: Date; period: string } | null {
  if (!dateRange) return null;

  const [startDateStr, endDateStr] = dateRange.split(",");
  const startDate = new Date(startDateStr);
  const endDate = new Date(endDateStr);

  const periodLength = endDate.getTime() - startDate.getTime();
  const previousEndDate = new Date(startDate.getTime() - 1);
  const previousStartDate = new Date(previousEndDate.getTime() - periodLength);

  const days = Math.ceil(periodLength / (1000 * 60 * 60 * 24));
  const period = days === 1 ? "from yesterday" : `from prior ${days} days`;

  return {
    startDate: previousStartDate,
    endDate: previousEndDate,
    period,
  };
}

function calculateTrendChange(current: number, previous: number): number {
  if (previous === 0) return current > 0 ? 100 : 0;
  return Math.round(((current - previous) / previous) * 100);
}

async function calculateTrends(
  currentMetrics: {
    completionRate: number;
    totalPins: number;
    urgentPins: number;
    overduePins: number;
    avgCompletionTimeHours: number;
    avgWorkDurationHours: number;
  },
  dateRange?: string,
  where?: any,
): Promise<
  | {
      completionRate: TrendData;
      totalPins: TrendData;
      urgentPins: TrendData;
      overduePins: TrendData;
      avgCompletionTimeHours: TrendData;
      avgWorkDurationHours: TrendData;
    }
  | undefined
> {
  const previousPeriod = calculatePreviousPeriod(dateRange);
  if (!previousPeriod || !where) return undefined;

  const previousWhere = {
    ...where,
    createdAt: {
      gte: previousPeriod.startDate,
      lte: previousPeriod.endDate,
    },
  };

  const [
    previousTotalPins,
    previousCompletedPins,
    previousUrgentPins,
    previousOverduePins,
    previousCompletionTimes,
  ] = await Promise.all([
    prisma.pin.count({ where: previousWhere }),
    prisma.pin.count({
      where: { ...previousWhere, completion: { isNot: null } },
    }),
    prisma.pin.count({ where: { ...previousWhere, urgent: true } }),
    prisma.pin.count({
      where: { ...previousWhere, historicallyOverdue: true },
    }),
    prisma.pin.findMany({
      where: { ...previousWhere, completion: { isNot: null } },
      select: {
        createdAt: true,
        completion: { select: { completedAt: true } },
      },
    }),
  ]);

  const previousCompletionRate = calculateCompletionRate(
    previousCompletedPins,
    previousTotalPins,
  );
  const previousAvgCompletionTimeHours = calculateAvgCompletionTime(
    previousCompletionTimes,
  );
  const previousCompletions = await prisma.pinCompletion.findMany({
    where: {
      pin: previousWhere,
    },
    select: { totalTimeMinutes: true },
  });
  const previousAvgWorkDurationHours =
    calculateAvgWorkDurationFromCompletions(previousCompletions);

  return {
    completionRate: {
      change: calculateTrendChange(
        currentMetrics.completionRate,
        previousCompletionRate,
      ),
      period: previousPeriod.period,
    },
    totalPins: {
      change: calculateTrendChange(currentMetrics.totalPins, previousTotalPins),
      period: previousPeriod.period,
    },
    urgentPins: {
      change: calculateTrendChange(
        currentMetrics.urgentPins,
        previousUrgentPins,
      ),
      period: previousPeriod.period,
      absoluteChange: currentMetrics.urgentPins - previousUrgentPins,
    },
    overduePins: {
      change: calculateTrendChange(
        currentMetrics.overduePins,
        previousOverduePins,
      ),
      period: previousPeriod.period,
      absoluteChange: currentMetrics.overduePins - previousOverduePins,
    },
    avgCompletionTimeHours: {
      change: calculateTrendChange(
        currentMetrics.avgCompletionTimeHours,
        previousAvgCompletionTimeHours,
      ),
      period: previousPeriod.period,
      absoluteChange:
        Math.round(
          (currentMetrics.avgCompletionTimeHours -
            previousAvgCompletionTimeHours) *
            10,
        ) / 10,
    },
    avgWorkDurationHours: {
      change: calculateTrendChange(
        currentMetrics.avgWorkDurationHours,
        previousAvgWorkDurationHours,
      ),
      period: previousPeriod.period,
      absoluteChange:
        Math.round(
          (currentMetrics.avgWorkDurationHours - previousAvgWorkDurationHours) *
            10,
        ) / 10,
    },
  };
}

async function getOverviewMetrics(
  where: any,
  filters: AnalyticsFilters,
): Promise<OverviewMetrics> {
  const [
    totalPins,
    completedPins,
    urgentPins,
    overduePins,
    completionTimes,
    completions,
  ] = await Promise.all([
    prisma.pin.count({ where }),
    prisma.pin.count({
      where: { ...where, completion: { isNot: null } },
    }),
    prisma.pin.count({
      where: { ...where, urgent: true },
    }),
    prisma.pin.count({
      where: { ...where, historicallyOverdue: true },
    }),
    prisma.pin.findMany({
      where: { ...where, completion: { isNot: null } },
      select: {
        createdAt: true,
        completion: { select: { completedAt: true } },
      },
    }),
    prisma.pinCompletion.findMany({
      where: {
        pin: where,
      },
      select: { totalTimeMinutes: true },
    }),
  ]);

  const avgCompletionTimeHours = calculateAvgCompletionTime(completionTimes);
  const avgWorkDurationHours =
    calculateAvgWorkDurationFromCompletions(completions);

  const currentMetrics = {
    completionRate: calculateCompletionRate(completedPins, totalPins),
    totalPins,
    urgentPins,
    overduePins,
    avgCompletionTimeHours,
    avgWorkDurationHours,
  };

  const trends = await calculateTrends(
    currentMetrics,
    filters.dateRange,
    where,
  );

  return {
    completionRate: currentMetrics.completionRate,
    totalPins: currentMetrics.totalPins,
    urgentPins,
    overduePins,
    avgCompletionTimeHours,
    avgWorkDurationHours,
    trends,
  };
}

async function getDepartmentMetrics(
  where: any,
  filters: AnalyticsFilters,
): Promise<DepartmentMetrics[]> {
  const departments = await prisma.department.findMany({
    where: filters.departmentIds?.length
      ? { id: { in: filters.departmentIds } }
      : {},
    include: {
      pins: {
        where,
        select: {
          id: true,
          status: true,
          createdAt: true,
          completion: {
            select: {
              completedAt: true,
              totalTimeMinutes: true,
            },
          },
        },
      },
    },
  });

  return departments.map((dept) => {
    const totalPins = dept.pins.length;
    const completedPinsArr = dept.pins.filter((pin) => pin.completion);
    const completedPinsCount = completedPinsArr.length;

    const avgResolutionTimeHours = calculateAvgCompletionTime(completedPinsArr);

    const deptCompletions = completedPinsArr
      .map((t) => t.completion)
      .filter((c) => c !== null);
    const avgWorkDurationHours =
      calculateAvgWorkDurationFromCompletions(deptCompletions);

    return {
      ...dept,
      completionRate: calculateCompletionRate(completedPinsCount, totalPins),
      completedPins: completedPinsCount,
      totalPins,
      avgResolutionTimeHours,
      avgWorkDurationHours,
    };
  });
}

async function getTopPerformers(
  where: any,
  filters: AnalyticsFilters,
): Promise<TopPerformer[]> {
  const userWhere: any = {
    deletedAt: null,
  };
  if (filters.departmentIds?.length) {
    userWhere.departments = {
      some: { id: { in: filters.departmentIds } },
    };
  }

  const users = await prisma.user.findMany({
    where: userWhere,
    include: {
      departments: true,
    },
  });

  const userIds = users.map((u) => u.id);

  const completions = await prisma.pinCompletion.findMany({
    where: {
      completedById: { in: userIds },
      pin: where,
    },
    select: {
      completedById: true,
      completedAt: true,
      totalTimeMinutes: true,
      pin: {
        select: {
          id: true,
          createdAt: true,
        },
      },
    },
  });

  const pinsByUser = completions.reduce(
    (acc, completion) => {
      const uId = completion.completedById;
      if (!acc[uId]) {
        acc[uId] = {
          completions: [],
          totalCompleted: 0,
        };
      }
      acc[uId].completions.push(completion);
      acc[uId].totalCompleted++;
      return acc;
    },
    {} as Record<
      string,
      { completions: typeof completions; totalCompleted: number }
    >,
  );

  const performers = users
    .map((emp) => {
      const empData = pinsByUser[emp.id];
      if (!empData || empData.totalCompleted === 0) return null;

      const avgCompletionTimeHours = calculateAvgCompletionTime(
        empData.completions.map((c) => ({
          createdAt: c.pin.createdAt,
          completion: { completedAt: c.completedAt },
        })),
      );

      const validWorkTimes = empData.completions
        .map((c) => c.totalTimeMinutes || 0)
        .filter((time) => time > 0);

      const avgWorkDurationHours =
        validWorkTimes.length > 0
          ? Math.round(
              (validWorkTimes.reduce((sum, t) => sum + t, 0) /
                validWorkTimes.length /
                60) *
                10,
            ) / 10
          : 0;

      return {
        user: emp,
        avgCompletionTimeHours,
        completedPins: empData.totalCompleted,
        avgWorkDurationHours,
      };
    })
    .filter((performer) => performer !== null)
    .sort((a, b) => b!.completedPins - a!.completedPins) as TopPerformer[];

  return performers;
}

async function getLocationHotspots(where: any): Promise<LocationHotspot[]> {
  const pins = await prisma.pin.findMany({
    where,
    select: {
      id: true,
      locationId: true,
      location: {
        select: {
          id: true,
          name: true,
          building: true,
        },
      },
    },
  });

  const locationMap = new Map<
    string,
    { name: string; id: string | null; count: number }
  >();

  pins.forEach((pin) => {
    let key: string;
    let locationName: string;
    let locationId: string | null;

    if (pin.location) {
      key = pin.location.id;
      locationName = pin.location.name;
      locationId = pin.location.id;
    } else {
      key = "unspecified";
      locationName = "Unspecified";
      locationId = null;
    }

    const existing = locationMap.get(key);
    if (existing) {
      existing.count++;
    } else {
      locationMap.set(key, {
        name: locationName,
        id: locationId,
        count: 1,
      });
    }
  });

  const totalPins = pins.length;

  return Array.from(locationMap.values())
    .map((loc) => ({
      location: loc.name,
      locationId: loc.id,
      pinCount: loc.count,
      percentageOfTotal:
        totalPins > 0 ? Math.round((loc.count / totalPins) * 100) : 0,
    }))
    .sort((a, b) => b.pinCount - a.pinCount)
    .slice(0, 10);
}

async function getRecurringOverviewMetrics(
  where: any,
  filters: AnalyticsFilters,
): Promise<RecurringOverviewMetrics> {
  const [totalPins, completedPins, overduePins, completions] =
    await Promise.all([
      prisma.pin.count({ where }),
      prisma.pin.count({
        where: { ...where, completion: { isNot: null } },
      }),
      prisma.pin.count({
        where: { ...where, historicallyOverdue: true },
      }),
      prisma.pinCompletion.findMany({
        where: { pin: where },
        select: { totalTimeMinutes: true },
      }),
    ]);

  const pinsWithRecurrence = await prisma.pin.findMany({
    where: { ...where, completion: { isNot: null } },
    select: {
      createdAt: true,
      completion: { select: { completedAt: true } },
      recurrence: { select: { frequency: true } },
    },
  });

  const onTimePins = pinsWithRecurrence.filter((pin) => {
    if (!pin.completion?.completedAt) return false;
    const freq = pin.recurrence?.frequency || "DAILY";
    const windowMs = (FREQUENCY_WINDOW_HOURS[freq] || 24) * 60 * 60 * 1000;
    const elapsed =
      new Date(pin.completion.completedAt).getTime() -
      new Date(pin.createdAt).getTime();
    return elapsed <= windowMs;
  });

  const onTimeRate =
    totalPins > 0 ? Math.round((onTimePins.length / totalPins) * 100) : 0;

  const now = new Date();

  const missedCount = await prisma.pin
    .findMany({
      where: {
        ...where,
        completion: null,
        recurrenceId: { not: null },
      },
      select: {
        createdAt: true,
        recurrence: { select: { frequency: true } },
      },
    })
    .then(
      (pins) =>
        pins.filter((pin) => {
          const freq = pin.recurrence?.frequency || "DAILY";
          const windowMs =
            (FREQUENCY_WINDOW_HOURS[freq] || 24) * 60 * 60 * 1000;
          return now.getTime() - new Date(pin.createdAt).getTime() > windowMs;
        }).length,
    );

  const avgWorkDurationHours =
    calculateAvgWorkDurationFromCompletions(completions);

  const currentMetrics = {
    completionRate: calculateCompletionRate(completedPins, totalPins),
    totalPins,
    onTimeRate,
    overduePins,
    avgWorkDurationHours,
    missedPins: missedCount,
  };

  const trends = await calculateRecurringTrends(
    currentMetrics,
    filters.dateRange,
    where,
  );

  return { ...currentMetrics, trends };
}

async function calculateRecurringTrends(
  currentMetrics: {
    completionRate: number;
    totalPins: number;
    onTimeRate: number;
    overduePins: number;
    avgWorkDurationHours: number;
    missedPins: number;
  },
  dateRange?: string,
  where?: any,
): Promise<RecurringOverviewMetrics["trends"]> {
  const previousPeriod = calculatePreviousPeriod(dateRange);
  if (!previousPeriod || !where) return undefined;

  const previousWhere = {
    ...where,
    createdAt: {
      gte: previousPeriod.startDate,
      lte: previousPeriod.endDate,
    },
  };

  const now = new Date();

  const [
    previousTotalPins,
    previousCompletedPins,
    previousOverduePins,
    previousCompletions,
    previousPinsWithRecurrence,
    previousIncompletePins,
  ] = await Promise.all([
    prisma.pin.count({ where: previousWhere }),
    prisma.pin.count({
      where: { ...previousWhere, completion: { isNot: null } },
    }),
    prisma.pin.count({
      where: { ...previousWhere, historicallyOverdue: true },
    }),
    prisma.pinCompletion.findMany({
      where: { pin: previousWhere },
      select: { totalTimeMinutes: true },
    }),
    prisma.pin.findMany({
      where: { ...previousWhere, completion: { isNot: null } },
      select: {
        createdAt: true,
        completion: { select: { completedAt: true } },
        recurrence: { select: { frequency: true } },
      },
    }),
    prisma.pin.findMany({
      where: {
        ...previousWhere,
        completion: null,
        recurrenceId: { not: null },
      },
      select: {
        createdAt: true,
        recurrence: { select: { frequency: true } },
      },
    }),
  ]);

  const previousOnTimePins = previousPinsWithRecurrence.filter((pin) => {
    if (!pin.completion?.completedAt) return false;
    const freq = pin.recurrence?.frequency || "DAILY";
    const windowMs = (FREQUENCY_WINDOW_HOURS[freq] || 24) * 60 * 60 * 1000;
    const elapsed =
      new Date(pin.completion.completedAt).getTime() -
      new Date(pin.createdAt).getTime();
    return elapsed <= windowMs;
  });

  const previousOnTimeRate =
    previousTotalPins > 0
      ? Math.round((previousOnTimePins.length / previousTotalPins) * 100)
      : 0;

  const previousMissedCount = previousIncompletePins.filter((pin) => {
    const freq = pin.recurrence?.frequency || "DAILY";
    const windowMs = (FREQUENCY_WINDOW_HOURS[freq] || 24) * 60 * 60 * 1000;
    return now.getTime() - new Date(pin.createdAt).getTime() > windowMs;
  }).length;

  const previousCompletionRate = calculateCompletionRate(
    previousCompletedPins,
    previousTotalPins,
  );
  const previousAvgWorkDurationHours =
    calculateAvgWorkDurationFromCompletions(previousCompletions);

  return {
    completionRate: {
      change: calculateTrendChange(
        currentMetrics.completionRate,
        previousCompletionRate,
      ),
      period: previousPeriod.period,
    },
    totalPins: {
      change: calculateTrendChange(currentMetrics.totalPins, previousTotalPins),
      period: previousPeriod.period,
    },
    onTimeRate: {
      change: calculateTrendChange(
        currentMetrics.onTimeRate,
        previousOnTimeRate,
      ),
      period: previousPeriod.period,
    },
    overduePins: {
      change: calculateTrendChange(
        currentMetrics.overduePins,
        previousOverduePins,
      ),
      period: previousPeriod.period,
      absoluteChange: currentMetrics.overduePins - previousOverduePins,
    },
    avgWorkDurationHours: {
      change: calculateTrendChange(
        currentMetrics.avgWorkDurationHours,
        previousAvgWorkDurationHours,
      ),
      period: previousPeriod.period,
      absoluteChange:
        Math.round(
          (currentMetrics.avgWorkDurationHours - previousAvgWorkDurationHours) *
            10,
        ) / 10,
    },
    missedPins: {
      change: calculateTrendChange(
        currentMetrics.missedPins,
        previousMissedCount,
      ),
      period: previousPeriod.period,
      absoluteChange: currentMetrics.missedPins - previousMissedCount,
    },
  };
}

async function getFrequencyBreakdown(
  where: any,
): Promise<FrequencyBreakdownItem[]> {
  const pins = await prisma.pin.findMany({
    where: {
      ...where,
      recurrenceId: { not: null },
    },
    select: {
      createdAt: true,
      completion: { select: { completedAt: true } },
      recurrence: { select: { frequency: true } },
    },
  });

  const grouped = new Map<
    string,
    {
      total: number;
      onTime: number;
      completionTimes: number[];
    }
  >();

  for (const pin of pins) {
    const freq = pin.recurrence?.frequency || "ONE_TIME";
    if (!grouped.has(freq)) {
      grouped.set(freq, { total: 0, onTime: 0, completionTimes: [] });
    }
    const group = grouped.get(freq)!;
    group.total++;

    if (pin.completion?.completedAt) {
      const elapsed =
        new Date(pin.completion.completedAt).getTime() -
        new Date(pin.createdAt).getTime();
      const elapsedHours = elapsed / (1000 * 60 * 60);
      group.completionTimes.push(elapsedHours);

      const windowHours = FREQUENCY_WINDOW_HOURS[freq] || 24;
      if (elapsedHours <= windowHours) {
        group.onTime++;
      }
    }
  }

  const result: FrequencyBreakdownItem[] = [];
  for (const [frequency, data] of grouped) {
    const completedCount = data.completionTimes.length;
    const avgCompletionTimeHours =
      completedCount > 0
        ? data.completionTimes.reduce((sum, t) => sum + t, 0) / completedCount
        : 0;

    result.push({
      frequency,
      pinCount: data.total,
      onTimeRate:
        completedCount > 0
          ? Math.round((data.onTime / completedCount) * 100)
          : 0,
      avgCompletionTimeHours,
      expectedWindowHours: FREQUENCY_WINDOW_HOURS[frequency] || 24,
    });
  }

  return result.sort(
    (a, b) =>
      (FREQUENCY_SORT_ORDER[a.frequency] ?? 99) -
      (FREQUENCY_SORT_ORDER[b.frequency] ?? 99),
  );
}

async function getStatusFlow(where: any): Promise<StatusFlowItem[]> {
  const pinIds = await prisma.pin.findMany({
    where,
    select: { id: true },
  });

  if (!pinIds.length) return [];

  const ids = pinIds.map((p) => p.id);

  const statusLogs = await prisma.pinLog.findMany({
    where: {
      pinId: { in: ids },
      action: "STATUS_CHANGED",
      oldStatus: { not: null },
      newStatus: { not: null },
    },
    select: {
      pinId: true,
      oldStatus: true,
      newStatus: true,
      createdAt: true,
    },
    orderBy: { createdAt: "asc" },
  });

  const statusTimes = new Map<string, { totalHours: number; count: number }>();

  const logsByPin = new Map<string, typeof statusLogs>();
  for (const log of statusLogs) {
    const existing = logsByPin.get(log.pinId) || [];
    existing.push(log);
    logsByPin.set(log.pinId, existing);
  }

  for (const [, logs] of logsByPin) {
    for (let i = 0; i < logs.length; i++) {
      const status = logs[i].oldStatus!;
      const enteredAt = i > 0 ? logs[i - 1].createdAt : logs[i].createdAt;
      const exitedAt = logs[i].createdAt;
      const hours =
        (new Date(exitedAt).getTime() - new Date(enteredAt).getTime()) /
        (1000 * 60 * 60);

      if (hours >= 0) {
        const existing = statusTimes.get(status) || {
          totalHours: 0,
          count: 0,
        };
        existing.totalHours += hours;
        existing.count++;
        statusTimes.set(status, existing);
      }
    }
  }

  const STATUS_ORDER = ["TODO", "IN_PROGRESS", "BLOCKED", "COMPLETE"];

  return STATUS_ORDER.filter((s) => statusTimes.has(s)).map((status) => {
    const data = statusTimes.get(status)!;
    return {
      status,
      avgTimeInStatusHours:
        Math.round((data.totalHours / data.count) * 10) / 10,
      transitionCount: data.count,
    };
  });
}

async function getReassignmentRate(where: any): Promise<number> {
  const pinIds = await prisma.pin.findMany({
    where,
    select: { id: true },
  });

  if (!pinIds.length) return 0;

  const ids = pinIds.map((p) => p.id);

  const reassignmentCount = await prisma.pinLog.count({
    where: {
      pinId: { in: ids },
      action: "REASSIGNED",
    },
  });

  return Math.round((reassignmentCount / pinIds.length) * 100);
}

interface HourlyDistributionItem {
  hour: number;
  count: number;
}

interface DayOfWeekItem {
  day: number;
  dayName: string;
  count: number;
}

interface PlatformBreakdownItem {
  platform: string;
  count: number;
  percentage: number;
}

interface SourceBreakdownItem {
  source: string;
  count: number;
  percentage: number;
}

interface TagItem {
  tag: string;
  count: number;
}

const DAY_NAMES = [
  "Sunday",
  "Monday",
  "Tuesday",
  "Wednesday",
  "Thursday",
  "Friday",
  "Saturday",
];

async function getHourlyDistribution(
  where: any,
): Promise<HourlyDistributionItem[]> {
  const pins = await prisma.pin.findMany({
    where,
    select: { createdAt: true },
  });

  const hours = new Array(24).fill(0);
  for (const pin of pins) {
    hours[pin.createdAt.getHours()]++;
  }

  return hours.map((count, hour) => ({ hour, count }));
}

async function getDayOfWeekDistribution(where: any): Promise<DayOfWeekItem[]> {
  const pins = await prisma.pin.findMany({
    where,
    select: { createdAt: true },
  });

  const days = new Array(7).fill(0);
  for (const pin of pins) {
    days[pin.createdAt.getDay()]++;
  }

  return days.map((count, day) => ({
    day,
    dayName: DAY_NAMES[day],
    count,
  }));
}

async function getPlatformBreakdown(
  where: any,
): Promise<PlatformBreakdownItem[]> {
  const grouped = await prisma.pin.groupBy({
    by: ["creationPlatform"],
    where,
    _count: { id: true },
  });

  const total = grouped.reduce((sum, g) => sum + g._count.id, 0);

  return grouped
    .map((g) => ({
      platform: g.creationPlatform,
      count: g._count.id,
      percentage: total > 0 ? Math.round((g._count.id / total) * 100) : 0,
    }))
    .sort((a, b) => b.count - a.count);
}

async function getSourceBreakdown(where: any): Promise<SourceBreakdownItem[]> {
  const grouped = await prisma.pin.groupBy({
    by: ["source"],
    where,
    _count: { id: true },
  });

  const total = grouped.reduce((sum, g) => sum + g._count.id, 0);

  return grouped
    .map((g) => ({
      source: g.source,
      count: g._count.id,
      percentage: total > 0 ? Math.round((g._count.id / total) * 100) : 0,
    }))
    .sort((a, b) => b.count - a.count);
}

async function getTopTags(where: any): Promise<TagItem[]> {
  const pins = await prisma.pin.findMany({
    where: { ...where, tags: { not: null } },
    select: { tags: true },
  });

  const tagMap = new Map<string, number>();
  for (const pin of pins) {
    if (!pin.tags) continue;
    const tags = pin.tags
      .split(",")
      .map((t) => t.trim())
      .filter(Boolean);
    for (const tag of tags) {
      tagMap.set(tag, (tagMap.get(tag) || 0) + 1);
    }
  }

  return Array.from(tagMap.entries())
    .map(([tag, count]) => ({ tag, count }))
    .sort((a, b) => b.count - a.count)
    .slice(0, 15);
}

export async function getAnalytics(
  filters: AnalyticsFilters,
): Promise<AnalyticsData | RecurringAnalyticsData> {
  const where = parseFilters(filters);

  const [
    hourlyDistribution,
    dayOfWeekDistribution,
    platformBreakdown,
    sourceBreakdown,
    topTags,
  ] = await Promise.all([
    getHourlyDistribution(where),
    getDayOfWeekDistribution(where),
    getPlatformBreakdown(where),
    getSourceBreakdown(where),
    getTopTags(where),
  ]);

  const extraFields = {
    hourlyDistribution,
    dayOfWeekDistribution,
    platformBreakdown,
    sourceBreakdown,
    topTags,
  };

  if (filters.type === "recurring") {
    const [
      overview,
      statusFlow,
      reassignmentRate,
      departments,
      topPerformers,
      frequencyBreakdown,
    ] = await Promise.all([
      getRecurringOverviewMetrics(where, filters),
      getStatusFlow(where),
      getReassignmentRate(where),
      getDepartmentMetrics(where, filters),
      getTopPerformers(where, filters),
      getFrequencyBreakdown(where),
    ]);

    return {
      overview,
      statusFlow,
      reassignmentRate,
      departments,
      topPerformers,
      frequencyBreakdown,
      ...extraFields,
    };
  }

  const [
    overview,
    statusFlow,
    reassignmentRate,
    departments,
    topPerformers,
    locationHotspots,
  ] = await Promise.all([
    getOverviewMetrics(where, filters),
    getStatusFlow(where),
    getReassignmentRate(where),
    getDepartmentMetrics(where, filters),
    getTopPerformers(where, filters),
    getLocationHotspots(where),
  ]);

  return {
    overview,
    statusFlow,
    reassignmentRate,
    departments,
    topPerformers,
    locationHotspots,
    ...extraFields,
  };
}
