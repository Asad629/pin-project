import { api } from "@/lib/api";
import type { EquipmentLogsResponse } from "@pin/contracts/entities";
import { equipmentKeys } from "@pin/query-keys";
import { keepPreviousData, useQuery } from "@tanstack/react-query";

export const EQUIPMENT_LOGS_PAGE_SIZE = 25;

export function useEquipmentLogs(
  equipmentId: string,
  page = 0,
  pageSize = EQUIPMENT_LOGS_PAGE_SIZE,
) {
  const query = useQuery<EquipmentLogsResponse>({
    queryKey: equipmentKeys.logs(equipmentId, page, pageSize),
    queryFn: async () => {
      return api.get<EquipmentLogsResponse>(
        `/equipment/${equipmentId}/logs?limit=${pageSize}&offset=${
          page * pageSize
        }`,
      );
    },
    enabled: !!equipmentId,
    placeholderData: keepPreviousData,
  });

  return {
    ...query,
    equipmentLogs: query.data?.data ?? [],
    totalCount: query.data?.meta.totalCount ?? 0,
  };
}
