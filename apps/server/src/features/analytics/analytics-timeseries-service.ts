import prisma from "@pin/database";

interface AnalyticsFilters {
  dateRange?: string;
  departmentIds?: string[];
  type?: "single-instance" | "recurring";
}

interface TimeSeriesDataPoint {
  date: string;
  pinsCreated: number;
  pinsCompleted: number;
  avgCompletionTimeHours: number;
  overdueCount: number;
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

export async function getTimeSeries(
  filters: AnalyticsFilters,
): Promise<{ daily: TimeSeriesDataPoint[] }> {
  const where = parseFilters(filters);

  const pins = await prisma.pin.findMany({
    where,
    select: {
      id: true,
      createdAt: true,
      historicallyOverdue: true,
      completion: {
        select: {
          completedAt: true,
        },
      },
    },
  });

  const dayMap = new Map<
    string,
    {
      created: number;
      completed: number;
      completionTimesMs: number[];
      overdue: number;
    }
  >();

  for (const pin of pins) {
    const createdDay = pin.createdAt.toISOString().split("T")[0];
    if (!dayMap.has(createdDay)) {
      dayMap.set(createdDay, {
        created: 0,
        completed: 0,
        completionTimesMs: [],
        overdue: 0,
      });
    }
    const dayData = dayMap.get(createdDay)!;
    dayData.created++;
    if (pin.historicallyOverdue) dayData.overdue++;

    if (pin.completion?.completedAt) {
      const completedDay = new Date(pin.completion.completedAt)
        .toISOString()
        .split("T")[0];

      if (!dayMap.has(completedDay)) {
        dayMap.set(completedDay, {
          created: 0,
          completed: 0,
          completionTimesMs: [],
          overdue: 0,
        });
      }
      const completedDayData = dayMap.get(completedDay)!;
      completedDayData.completed++;
      completedDayData.completionTimesMs.push(
        new Date(pin.completion.completedAt).getTime() -
          pin.createdAt.getTime(),
      );
    }
  }

  const daily: TimeSeriesDataPoint[] = Array.from(dayMap.entries())
    .sort(([a], [b]) => a.localeCompare(b))
    .map(([date, data]) => ({
      date,
      pinsCreated: data.created,
      pinsCompleted: data.completed,
      avgCompletionTimeHours:
        data.completionTimesMs.length > 0
          ? Math.round(
              (data.completionTimesMs.reduce((sum, t) => sum + t, 0) /
                data.completionTimesMs.length /
                (1000 * 60 * 60)) *
                10,
            ) / 10
          : 0,
      overdueCount: data.overdue,
    }));

  return { daily };
}
