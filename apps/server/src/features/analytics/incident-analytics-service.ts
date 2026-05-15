import prisma from "@pin/database";

interface IncidentAnalyticsFilters {
  dateRange?: string;
}

interface TrendData {
  change: number;
  period: string;
  absoluteChange?: number;
}

interface IncidentOverviewMetrics {
  totalIncidents: number;
  clearanceRate: number;
  avgResponseTimeMinutes: number;
  avgResolutionTimeMinutes: number;
  openIncidents: number;
  avgOnSceneTimeMinutes: number;
  trends?: {
    totalIncidents: TrendData;
    clearanceRate: TrendData;
    avgResponseTimeMinutes: TrendData;
    avgResolutionTimeMinutes: TrendData;
    openIncidents: TrendData;
    avgOnSceneTimeMinutes: TrendData;
  };
}

interface TypeBreakdownItem {
  type: string;
  count: number;
  percentage: number;
}

interface ResponsePhaseTimeline {
  avgDispatchMinutes: number;
  avgEnRouteMinutes: number;
  avgArrivalMinutes: number;
  avgOnSceneMinutes: number;
}

interface LocationHotspot {
  location: string;
  locationId: string | null;
  count: number;
  percentage: number;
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

interface TopResponder {
  user: {
    id: string;
    firstName: string;
    lastName: string;
    email: string;
    role: {
      id: string;
      name: string;
    };
    departments: {
      id: string;
      name: string;
      color: string | null;
      icon: string | null;
    }[];
  };
  incidentCount: number;
  avgResponseTimeMinutes: number;
}

interface SubcategoryItem {
  subcategory: string;
  type: string;
  count: number;
}

interface IncidentAnalyticsData {
  overview: IncidentOverviewMetrics;
  typeBreakdown: TypeBreakdownItem[];
  responseTimeline: ResponsePhaseTimeline;
  locationHotspots: LocationHotspot[];
  hourlyDistribution: HourlyDistributionItem[];
  dayOfWeekDistribution: DayOfWeekItem[];
  platformBreakdown: PlatformBreakdownItem[];
  topResponders: TopResponder[];
  subcategoryBreakdown: SubcategoryItem[];
  reportCompleteness: {
    withReports: number;
    withoutReports: number;
    percentage: number;
  };
  pinConversion: {
    converted: number;
    total: number;
    percentage: number;
  };
  timeseries: { date: string; created: number; cleared: number }[];
}

function parseFilters(filters: IncidentAnalyticsFilters) {
  const where: any = { deletedAt: null };

  if (filters.dateRange) {
    const [startDate, endDate] = filters.dateRange.split(",");
    where.createdAt = {
      gte: new Date(startDate),
      lte: new Date(endDate),
    };
  }

  return where;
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

  return { startDate: previousStartDate, endDate: previousEndDate, period };
}

function calculateTrendChange(current: number, previous: number): number {
  if (previous === 0) return current > 0 ? 100 : 0;
  return Math.round(((current - previous) / previous) * 100);
}

function diffMinutes(start: Date, end: Date): number {
  return (end.getTime() - start.getTime()) / (1000 * 60);
}

function avgOfPositives(values: number[]): number {
  const positives = values.filter((v) => v > 0);
  if (!positives.length) return 0;
  return Math.round(positives.reduce((s, v) => s + v, 0) / positives.length);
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

async function getOverview(
  where: any,
  filters: IncidentAnalyticsFilters,
): Promise<IncidentOverviewMetrics> {
  const incidents = await prisma.incident.findMany({
    where,
    select: {
      id: true,
      status: true,
      createdAt: true,
      dispatched: true,
      enRoute: true,
      onScene: true,
      cleared: true,
    },
  });

  const total = incidents.length;
  const cleared = incidents.filter(
    (i) => i.status === "CLEARED" || i.status === "CLOSED",
  ).length;
  const open = incidents.filter((i) => i.status === "OPEN").length;

  const responseTimes = incidents
    .filter((i) => i.dispatched)
    .map((i) => diffMinutes(i.createdAt, i.dispatched!));

  const resolutionTimes = incidents
    .filter((i) => i.cleared)
    .map((i) => diffMinutes(i.createdAt, i.cleared!));

  const onSceneTimes = incidents
    .filter((i) => i.onScene && i.cleared)
    .map((i) => diffMinutes(i.onScene!, i.cleared!));

  const currentMetrics = {
    totalIncidents: total,
    clearanceRate: total > 0 ? Math.round((cleared / total) * 100) : 0,
    avgResponseTimeMinutes: avgOfPositives(responseTimes),
    avgResolutionTimeMinutes: avgOfPositives(resolutionTimes),
    openIncidents: open,
    avgOnSceneTimeMinutes: avgOfPositives(onSceneTimes),
  };

  const previousPeriod = calculatePreviousPeriod(filters.dateRange);
  let trends: IncidentOverviewMetrics["trends"];

  if (previousPeriod) {
    const previousWhere = {
      ...where,
      createdAt: { gte: previousPeriod.startDate, lte: previousPeriod.endDate },
    };

    const prevIncidents = await prisma.incident.findMany({
      where: previousWhere,
      select: {
        id: true,
        status: true,
        createdAt: true,
        dispatched: true,
        onScene: true,
        cleared: true,
      },
    });

    const prevTotal = prevIncidents.length;
    const prevCleared = prevIncidents.filter(
      (i) => i.status === "CLEARED" || i.status === "CLOSED",
    ).length;
    const prevOpen = prevIncidents.filter((i) => i.status === "OPEN").length;

    const prevResponseTimes = prevIncidents
      .filter((i) => i.dispatched)
      .map((i) => diffMinutes(i.createdAt, i.dispatched!));

    const prevResolutionTimes = prevIncidents
      .filter((i) => i.cleared)
      .map((i) => diffMinutes(i.createdAt, i.cleared!));

    const prevOnSceneTimes = prevIncidents
      .filter((i) => i.onScene && i.cleared)
      .map((i) => diffMinutes(i.onScene!, i.cleared!));

    const prevMetrics = {
      totalIncidents: prevTotal,
      clearanceRate:
        prevTotal > 0 ? Math.round((prevCleared / prevTotal) * 100) : 0,
      avgResponseTimeMinutes: avgOfPositives(prevResponseTimes),
      avgResolutionTimeMinutes: avgOfPositives(prevResolutionTimes),
      openIncidents: prevOpen,
      avgOnSceneTimeMinutes: avgOfPositives(prevOnSceneTimes),
    };

    trends = {
      totalIncidents: {
        change: calculateTrendChange(
          currentMetrics.totalIncidents,
          prevMetrics.totalIncidents,
        ),
        period: previousPeriod.period,
        absoluteChange:
          currentMetrics.totalIncidents - prevMetrics.totalIncidents,
      },
      clearanceRate: {
        change: calculateTrendChange(
          currentMetrics.clearanceRate,
          prevMetrics.clearanceRate,
        ),
        period: previousPeriod.period,
      },
      avgResponseTimeMinutes: {
        change: calculateTrendChange(
          currentMetrics.avgResponseTimeMinutes,
          prevMetrics.avgResponseTimeMinutes,
        ),
        period: previousPeriod.period,
        absoluteChange:
          currentMetrics.avgResponseTimeMinutes -
          prevMetrics.avgResponseTimeMinutes,
      },
      avgResolutionTimeMinutes: {
        change: calculateTrendChange(
          currentMetrics.avgResolutionTimeMinutes,
          prevMetrics.avgResolutionTimeMinutes,
        ),
        period: previousPeriod.period,
        absoluteChange:
          currentMetrics.avgResolutionTimeMinutes -
          prevMetrics.avgResolutionTimeMinutes,
      },
      openIncidents: {
        change: calculateTrendChange(
          currentMetrics.openIncidents,
          prevMetrics.openIncidents,
        ),
        period: previousPeriod.period,
        absoluteChange:
          currentMetrics.openIncidents - prevMetrics.openIncidents,
      },
      avgOnSceneTimeMinutes: {
        change: calculateTrendChange(
          currentMetrics.avgOnSceneTimeMinutes,
          prevMetrics.avgOnSceneTimeMinutes,
        ),
        period: previousPeriod.period,
        absoluteChange:
          currentMetrics.avgOnSceneTimeMinutes -
          prevMetrics.avgOnSceneTimeMinutes,
      },
    };
  }

  return { ...currentMetrics, trends };
}

async function getTypeBreakdown(where: any): Promise<TypeBreakdownItem[]> {
  const grouped = await prisma.incident.groupBy({
    by: ["incidentType"],
    where,
    _count: { id: true },
  });

  const total = grouped.reduce((sum, g) => sum + g._count.id, 0);

  return grouped
    .map((g) => ({
      type: g.incidentType,
      count: g._count.id,
      percentage: total > 0 ? Math.round((g._count.id / total) * 100) : 0,
    }))
    .sort((a, b) => b.count - a.count);
}

async function getResponseTimeline(where: any): Promise<ResponsePhaseTimeline> {
  const incidents = await prisma.incident.findMany({
    where,
    select: {
      createdAt: true,
      dispatched: true,
      enRoute: true,
      onScene: true,
      cleared: true,
    },
  });

  const dispatchTimes = incidents
    .filter((i) => i.dispatched)
    .map((i) => diffMinutes(i.createdAt, i.dispatched!));

  const enRouteTimes = incidents
    .filter((i) => i.dispatched && i.enRoute)
    .map((i) => diffMinutes(i.dispatched!, i.enRoute!));

  const arrivalTimes = incidents
    .filter((i) => i.enRoute && i.onScene)
    .map((i) => diffMinutes(i.enRoute!, i.onScene!));

  const onSceneTimes = incidents
    .filter((i) => i.onScene && i.cleared)
    .map((i) => diffMinutes(i.onScene!, i.cleared!));

  return {
    avgDispatchMinutes: avgOfPositives(dispatchTimes),
    avgEnRouteMinutes: avgOfPositives(enRouteTimes),
    avgArrivalMinutes: avgOfPositives(arrivalTimes),
    avgOnSceneMinutes: avgOfPositives(onSceneTimes),
  };
}

async function getLocationHotspots(where: any): Promise<LocationHotspot[]> {
  const incidents = await prisma.incident.findMany({
    where,
    select: {
      locationId: true,
      location: { select: { id: true, name: true } },
    },
  });

  const total = incidents.length;
  const locationMap = new Map<
    string,
    { name: string; id: string | null; count: number }
  >();

  for (const inc of incidents) {
    const key = inc.location?.id || "unspecified";
    const name = inc.location?.name || "Unspecified";
    const existing = locationMap.get(key);
    if (existing) {
      existing.count++;
    } else {
      locationMap.set(key, { name, id: inc.location?.id || null, count: 1 });
    }
  }

  return Array.from(locationMap.values())
    .map((loc) => ({
      location: loc.name,
      locationId: loc.id,
      count: loc.count,
      percentage: total > 0 ? Math.round((loc.count / total) * 100) : 0,
    }))
    .sort((a, b) => b.count - a.count)
    .slice(0, 10);
}

async function getHourlyDistribution(
  where: any,
): Promise<HourlyDistributionItem[]> {
  const incidents = await prisma.incident.findMany({
    where,
    select: { createdAt: true, timeOfCall: true },
  });

  const hours = new Array(24).fill(0);
  for (const inc of incidents) {
    const time = inc.timeOfCall || inc.createdAt;
    hours[time.getHours()]++;
  }

  return hours.map((count, hour) => ({ hour, count }));
}

async function getDayOfWeekDistribution(where: any): Promise<DayOfWeekItem[]> {
  const incidents = await prisma.incident.findMany({
    where,
    select: { createdAt: true, timeOfCall: true },
  });

  const days = new Array(7).fill(0);
  for (const inc of incidents) {
    const time = inc.timeOfCall || inc.createdAt;
    days[time.getDay()]++;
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
  const grouped = await prisma.incident.groupBy({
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

async function getTopResponders(where: any): Promise<TopResponder[]> {
  const completions = await prisma.incidentCompletion.findMany({
    where: { incident: where },
    select: {
      completedById: true,
      completedAt: true,
      incident: {
        select: { createdAt: true },
      },
      completedBy: {
        select: {
          id: true,
          firstName: true,
          lastName: true,
          email: true,
          role: { select: { id: true, name: true } },
          departments: {
            select: { id: true, name: true, color: true, icon: true },
          },
        },
      },
    },
  });

  const byUser = new Map<
    string,
    {
      user: TopResponder["user"];
      count: number;
      responseTimes: number[];
    }
  >();

  for (const c of completions) {
    const existing = byUser.get(c.completedById);
    const responseTime = diffMinutes(c.incident.createdAt, c.completedAt);

    if (existing) {
      existing.count++;
      if (responseTime > 0) existing.responseTimes.push(responseTime);
    } else {
      byUser.set(c.completedById, {
        user: c.completedBy,
        count: 1,
        responseTimes: responseTime > 0 ? [responseTime] : [],
      });
    }
  }

  return Array.from(byUser.values())
    .map((data) => ({
      user: data.user,
      incidentCount: data.count,
      avgResponseTimeMinutes: avgOfPositives(data.responseTimes),
    }))
    .sort((a, b) => b.incidentCount - a.incidentCount)
    .slice(0, 10);
}

async function getSubcategoryBreakdown(where: any): Promise<SubcategoryItem[]> {
  const incidents = await prisma.incident.findMany({
    where: { ...where, incidentSubcategory: { not: null } },
    select: { incidentSubcategory: true, incidentType: true },
  });

  const map = new Map<string, { type: string; count: number }>();
  for (const inc of incidents) {
    const key = `${inc.incidentType}:${inc.incidentSubcategory}`;
    const existing = map.get(key);
    if (existing) {
      existing.count++;
    } else {
      map.set(key, { type: inc.incidentType, count: 1 });
    }
  }

  return Array.from(map.entries())
    .map(([key, data]) => ({
      subcategory: key.split(":")[1],
      type: data.type,
      count: data.count,
    }))
    .sort((a, b) => b.count - a.count)
    .slice(0, 15);
}

async function getReportCompleteness(where: any) {
  const [total, withReports] = await Promise.all([
    prisma.incident.count({ where }),
    prisma.incident.count({
      where: { ...where, reports: { some: {} } },
    }),
  ]);

  return {
    withReports,
    withoutReports: total - withReports,
    percentage: total > 0 ? Math.round((withReports / total) * 100) : 0,
  };
}

async function getPinConversion(where: any) {
  const [total, converted] = await Promise.all([
    prisma.incident.count({ where }),
    prisma.incident.count({
      where: { ...where, convertedFromPinId: { not: null } },
    }),
  ]);

  return {
    converted,
    total,
    percentage: total > 0 ? Math.round((converted / total) * 100) : 0,
  };
}

async function getTimeseries(where: any, dateRange?: string) {
  const incidents = await prisma.incident.findMany({
    where,
    select: { createdAt: true, cleared: true },
  });

  const dateMap = new Map<string, { created: number; cleared: number }>();

  for (const inc of incidents) {
    const createdDate = inc.createdAt.toISOString().split("T")[0];
    const entry = dateMap.get(createdDate) || { created: 0, cleared: 0 };
    entry.created++;
    dateMap.set(createdDate, entry);

    if (inc.cleared) {
      const clearedDate = inc.cleared.toISOString().split("T")[0];
      const clearedEntry = dateMap.get(clearedDate) || {
        created: 0,
        cleared: 0,
      };
      clearedEntry.cleared++;
      dateMap.set(clearedDate, clearedEntry);
    }
  }

  if (dateRange) {
    const [startStr, endStr] = dateRange.split(",");
    const start = new Date(startStr);
    const end = new Date(endStr);
    const current = new Date(start);

    while (current <= end) {
      const dateStr = current.toISOString().split("T")[0];
      if (!dateMap.has(dateStr)) {
        dateMap.set(dateStr, { created: 0, cleared: 0 });
      }
      current.setDate(current.getDate() + 1);
    }
  }

  return Array.from(dateMap.entries())
    .map(([date, data]) => ({ date, ...data }))
    .sort((a, b) => a.date.localeCompare(b.date));
}

export async function getIncidentAnalytics(
  filters: IncidentAnalyticsFilters,
): Promise<IncidentAnalyticsData> {
  const where = parseFilters(filters);

  const [
    overview,
    typeBreakdown,
    responseTimeline,
    locationHotspots,
    hourlyDistribution,
    dayOfWeekDistribution,
    platformBreakdown,
    topResponders,
    subcategoryBreakdown,
    reportCompleteness,
    pinConversion,
    timeseries,
  ] = await Promise.all([
    getOverview(where, filters),
    getTypeBreakdown(where),
    getResponseTimeline(where),
    getLocationHotspots(where),
    getHourlyDistribution(where),
    getDayOfWeekDistribution(where),
    getPlatformBreakdown(where),
    getTopResponders(where),
    getSubcategoryBreakdown(where),
    getReportCompleteness(where),
    getPinConversion(where),
    getTimeseries(where, filters.dateRange),
  ]);

  return {
    overview,
    typeBreakdown,
    responseTimeline,
    locationHotspots,
    hourlyDistribution,
    dayOfWeekDistribution,
    platformBreakdown,
    topResponders,
    subcategoryBreakdown,
    reportCompleteness,
    pinConversion,
    timeseries,
  };
}
