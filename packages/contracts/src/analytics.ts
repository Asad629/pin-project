import { z } from "zod";
import {
  ANALYTICS_MAX_DATE_RANGE_DAYS,
  analyticsPinTypeValues,
} from "./analytics.values.js";
import type { Pin } from "./entities.js";

export {
  ANALYTICS_MAX_DATE_RANGE_DAYS,
  analyticsPinTypeValues,
} from "./analytics.values.js";

export const analyticsPinTypeSchema = z.enum(analyticsPinTypeValues);

const MS_PER_DAY = 24 * 60 * 60 * 1000;

const analyticsDateRangeSchema = z.string().refine((value) => {
  const [start, end, extra] = value.split(",");
  if (!start || !end || extra !== undefined) return false;

  const startTime = new Date(start).getTime();
  const endTime = new Date(end).getTime();

  if (
    !Number.isFinite(startTime) ||
    !Number.isFinite(endTime) ||
    startTime > endTime
  ) {
    return false;
  }

  return endTime - startTime <= ANALYTICS_MAX_DATE_RANGE_DAYS * MS_PER_DAY;
}, `dateRange must be two valid dates in order, spanning at most ${ANALYTICS_MAX_DATE_RANGE_DAYS} days`);

export const analyticsPinsQuerySchema = z.object({
  dateRange: analyticsDateRangeSchema.optional(),
  departmentIds: z.string().optional(),
  type: analyticsPinTypeSchema.optional(),
});

export const analyticsDepartmentQuerySchema = z.object({
  departmentIds: z.string().optional(),
});

export const analyticsIncidentsQuerySchema = z.object({
  dateRange: analyticsDateRangeSchema.optional(),
});

export type AnalyticsPinType = z.infer<typeof analyticsPinTypeSchema>;
export type AnalyticsPinsQuery = z.infer<typeof analyticsPinsQuerySchema>;
export type AnalyticsDepartmentQuery = z.infer<
  typeof analyticsDepartmentQuerySchema
>;
export type AnalyticsIncidentsQuery = z.infer<
  typeof analyticsIncidentsQuerySchema
>;

export interface TrendData {
  change: number;
  period: string;
  absoluteChange?: number;
}

export interface OverviewMetrics {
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

export interface RecurringOverviewMetrics {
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

export interface DepartmentMetrics {
  id: string;
  name: string;
  description?: string | null;
  color?: string | null;
  icon?: string | null;
  completionRate: number;
  completedPins: number;
  totalPins: number;
  avgResolutionTimeHours: number;
  avgWorkDurationHours: number;
}

export interface AnalyticsUser {
  id: string;
  firstName: string;
  lastName: string;
  email: string;
  profilePicture?: string | null;
  departments?: Array<{
    id: string;
    name: string;
    color?: string | null;
    icon?: string | null;
  }>;
  role?: unknown;
}

export interface TopPerformer {
  user: AnalyticsUser;
  avgCompletionTimeHours: number;
  avgWorkDurationHours: number;
  completedPins: number;
}

export interface LocationHotspot {
  location: string;
  locationId?: string | null;
  pinCount: number;
  percentageOfTotal: number;
}

export interface FrequencyBreakdownItem {
  frequency: string;
  pinCount: number;
  onTimeRate: number;
  avgCompletionTimeHours: number;
  expectedWindowHours: number;
}

export interface StatusFlowItem {
  status: string;
  avgTimeInStatusHours: number;
  transitionCount: number;
}

export interface HourlyDistributionItem {
  hour: number;
  count: number;
}

export interface DayOfWeekItem {
  day: number;
  dayName: string;
  count: number;
}

export interface PlatformBreakdownItem {
  platform: string;
  count: number;
  percentage: number;
}

export interface SourceBreakdownItem {
  source: string;
  count: number;
  percentage: number;
}

export interface TagItem {
  tag: string;
  count: number;
}

export interface ExtraAnalyticsFields {
  hourlyDistribution: HourlyDistributionItem[];
  dayOfWeekDistribution: DayOfWeekItem[];
  platformBreakdown: PlatformBreakdownItem[];
  sourceBreakdown: SourceBreakdownItem[];
  topTags: TagItem[];
}

export interface AnalyticsData extends ExtraAnalyticsFields {
  overview: OverviewMetrics;
  statusFlow: StatusFlowItem[];
  reassignmentRate: number;
  departments: DepartmentMetrics[];
  topPerformers: TopPerformer[];
  locationHotspots: LocationHotspot[];
}

export interface RecurringAnalyticsData extends ExtraAnalyticsFields {
  overview: RecurringOverviewMetrics;
  statusFlow: StatusFlowItem[];
  reassignmentRate: number;
  departments: DepartmentMetrics[];
  topPerformers: TopPerformer[];
  frequencyBreakdown: FrequencyBreakdownItem[];
}

export interface DailySummaryData {
  date: string;
  summary: {
    pinsCompleted: number;
    pinsCreated: number;
    activeTeamMembers: number;
    totalTimeLoggedMinutes: number;
  };
  completedPins: Pin[];
  teamActivity: Array<{
    user: AnalyticsUser;
    pinsCompleted: number;
    totalTimeLoggedMinutes: number;
    departmentId: string;
  }>;
  createdPins: Pin[];
}
