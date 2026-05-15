import type { ApiResponse, Department } from "@pin/contracts/entities";
import { AxiosResponse } from "axios";
import apiClient from "./api/client";

export const getDepartments = async (): Promise<Department[]> => {
  const response: AxiosResponse<ApiResponse<Department[]>> =
    await apiClient.get("/api/v1/departments");
  return response.data.data || [];
};

export const getDepartmentById = async (
  departmentId: string,
): Promise<Department | null> => {
  const response: AxiosResponse<ApiResponse<Department>> = await apiClient.get(
    `/api/v1/departments/${departmentId}`,
  );
  return response.data.data || null;
};
