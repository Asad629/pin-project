import type {
  AnalyticsData,
  AnalyticsPinType,
  RecurringAnalyticsData,
} from "@pin/contracts/analytics";
import axiosClient from "./api/client";

interface AnalyticsParams {
  dateRange?: string;
  departmentIds?: string[];
  type?: AnalyticsPinType;
}

export const getAnalytics = async (
  params: AnalyticsParams,
): Promise<AnalyticsData | RecurringAnalyticsData> => {
  const queryParams: any = {};

  if (params.dateRange) {
    queryParams.dateRange = params.dateRange;
  }

  if (params.departmentIds && params.departmentIds.length > 0) {
    queryParams.departmentIds = params.departmentIds.join(",");
  }

  if (params.type) {
    queryParams.type = params.type;
  }

  const response = await axiosClient.get("/api/v1/analytics", {
    params: queryParams,
  });
  return response.data.data;
};
