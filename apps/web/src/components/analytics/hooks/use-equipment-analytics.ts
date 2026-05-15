import { api } from "@/lib/api";
import { analyticsKeys } from "@pin/query-keys";
import { useQuery } from "@tanstack/react-query";

export interface EquipmentConditionBreakdown {
  condition: string;
  count: number;
  percentage: number;
}

export interface EquipmentDepartmentBreakdown {
  departmentId: string;
  departmentName: string;
  departmentColor: string | null;
  departmentIcon: string | null;
  total: number;
  excellent: number;
  good: number;
  poor: number;
  outOfService: number;
}

export interface EquipmentTypeBreakdown {
  typeId: string;
  typeName: string;
  typeColor: string | null;
  typeIcon: string | null;
  count: number;
  percentage: number;
}

export interface EolItem {
  id: string;
  name: string;
  condition: string;
  endOfLifeDate: string;
  departmentName: string | null;
  locationName: string | null;
  daysUntilEol: number;
}

export interface EquipmentAlertItem {
  id: string;
  name: string;
  condition: string;
  departmentName: string | null;
  locationName: string | null;
}

export interface EquipmentAnalyticsData {
  overview: {
    total: number;
    excellent: number;
    good: number;
    poor: number;
    outOfService: number;
    approachingEol: number;
    avgAge: number;
  };
  conditionBreakdown: EquipmentConditionBreakdown[];
  departmentBreakdown: EquipmentDepartmentBreakdown[];
  typeBreakdown: EquipmentTypeBreakdown[];
  eolItems: EolItem[];
  alerts: EquipmentAlertItem[];
}

interface UseEquipmentAnalyticsParams {
  departmentIds?: string[];
}

export function useEquipmentAnalytics(
  params?: UseEquipmentAnalyticsParams | undefined,
) {
  return useQuery<EquipmentAnalyticsData>({
    queryKey: analyticsKeys.equipment(params?.departmentIds),
    enabled: params !== undefined,
    queryFn: async () => {
      const queryParams: Record<string, string> = {};

      if (params?.departmentIds && params.departmentIds.length > 0) {
        queryParams.departmentIds = params.departmentIds.join(",");
      }

      const searchParams = new URLSearchParams(queryParams).toString();
      const url = `/analytics/equipment${searchParams ? `?${searchParams}` : ""}`;

      const response = await api.get<{ data: EquipmentAnalyticsData }>(url);
      return response.data;
    },
    staleTime: 1000 * 60 * 5,
  });
}
