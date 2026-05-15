import { api } from "@/lib/api";
import { analyticsKeys } from "@pin/query-keys";
import { useQuery } from "@tanstack/react-query";

interface TrendData {
  change: number;
  period: string;
  absoluteChange?: number;
}

export interface IncidentOverviewMetrics {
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

export interface TypeBreakdownItem {
  type: string;
  count: number;
  percentage: number;
}

export interface ResponsePhaseTimeline {
  avgDispatchMinutes: number;
  avgEnRouteMinutes: number;
  avgArrivalMinutes: number;
  avgOnSceneMinutes: number;
}

export interface LocationHotspot {
  location: string;
  locationId: string | null;
  count: number;
  percentage: number;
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

export interface TopResponder {
  user: {
    id: string;
    firstName: string;
    lastName: string;
    email: string;
    departments?: Array<{
      id: string;
      name: string;
      color?: string | null;
      icon?: string | null;
    }>;
    role: string;
  };
  incidentCount: number;
  avgResponseTimeMinutes: number;
}

export interface SubcategoryItem {
  subcategory: string;
  type: string;
  count: number;
}

export interface IncidentTimeseriesItem {
  date: string;
  created: number;
  cleared: number;
}

export interface IncidentAnalyticsData {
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
  timeseries: IncidentTimeseriesItem[];
}

interface UseIncidentAnalyticsParams {
  dateRange?: string;
}

export function useIncidentAnalytics(params?: UseIncidentAnalyticsParams) {
  return useQuery<IncidentAnalyticsData>({
    queryKey: analyticsKeys.all("incidents", params?.dateRange),
    enabled: params !== undefined,
    queryFn: async () => {
      const queryParams: Record<string, string> = {};

      if (params?.dateRange) {
        queryParams.dateRange = params.dateRange;
      }

      const queryString = new URLSearchParams(queryParams).toString();
      const endpoint = `/analytics/incidents${queryString ? `?${queryString}` : ""}`;

      const response = await api.get<{ data: IncidentAnalyticsData }>(endpoint);
      return response.data;
    },
    staleTime: 5 * 60 * 1000,
    gcTime: 10 * 60 * 1000,
  });
}
