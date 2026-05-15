import type { DailySummaryData } from "@pin/contracts/analytics";
import axiosClient from "./api/client";

export const getDailySummary = async (
  departmentIds?: string[],
): Promise<DailySummaryData | null> => {
  const params: Record<string, string> = {};
  if (departmentIds && departmentIds.length > 0) {
    params.departmentIds = departmentIds.join(",");
  }
  const response = await axiosClient.get("/api/v1/analytics/daily-summary", {
    params,
  });
  return response.data.data;
};
