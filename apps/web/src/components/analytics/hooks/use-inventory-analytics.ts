import { api } from "@/lib/api";
import { analyticsKeys } from "@pin/query-keys";
import { useQuery } from "@tanstack/react-query";

export interface InventoryCategoryBreakdown {
  categoryId: string;
  categoryName: string;
  itemCount: number;
  totalQuantity: number;
  belowThreshold: number;
}

export interface InventoryDepartmentBreakdown {
  departmentId: string;
  departmentName: string;
  departmentColor: string | null;
  departmentIcon: string | null;
  itemCount: number;
  totalQuantity: number;
  belowThreshold: number;
  totalValue: number;
}

export interface LowStockItem {
  id: string;
  name: string;
  quantityOnHand: number;
  minThreshold: number;
  deficit: number;
  unit: string | null;
  departmentName: string | null;
  categoryName: string | null;
  locationName: string | null;
}

export interface InventoryActivity {
  id: string;
  action: string;
  inventoryId: string | null;
  inventoryName: string | null;
  performedByName: string | null;
  updatedFieldName: string | null;
  oldValue: string | null;
  newValue: string | null;
  createdAt: string;
}

export interface InventoryAnalyticsData {
  overview: {
    totalItems: number;
    totalQuantity: number;
    belowThreshold: number;
    totalValue: number;
    categoriesCount: number;
    suppliersCount: number;
  };
  categoryBreakdown: InventoryCategoryBreakdown[];
  departmentBreakdown: InventoryDepartmentBreakdown[];
  lowStockItems: LowStockItem[];
  recentActivity: InventoryActivity[];
}

interface UseInventoryAnalyticsParams {
  departmentIds?: string[];
}

export function useInventoryAnalytics(
  params?: UseInventoryAnalyticsParams | undefined,
) {
  return useQuery<InventoryAnalyticsData>({
    queryKey: analyticsKeys.inventory(params?.departmentIds),
    enabled: params !== undefined,
    queryFn: async () => {
      const queryParams: Record<string, string> = {};

      if (params?.departmentIds && params.departmentIds.length > 0) {
        queryParams.departmentIds = params.departmentIds.join(",");
      }

      const searchParams = new URLSearchParams(queryParams).toString();
      const url = `/analytics/inventory${searchParams ? `?${searchParams}` : ""}`;

      const response = await api.get<{ data: InventoryAnalyticsData }>(url);
      return response.data;
    },
    staleTime: 1000 * 60 * 5,
  });
}
