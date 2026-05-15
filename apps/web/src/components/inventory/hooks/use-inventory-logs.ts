import { api } from "@/lib/api";
import type { InventoryLogsResponse } from "@pin/contracts/entities";
import { inventoryKeys } from "@pin/query-keys";
import { keepPreviousData, useQuery } from "@tanstack/react-query";

export const INVENTORY_LOGS_PAGE_SIZE = 25;

export function useInventoryLogs(
  inventoryId: string,
  page = 0,
  pageSize = INVENTORY_LOGS_PAGE_SIZE,
) {
  const query = useQuery<InventoryLogsResponse>({
    queryKey: inventoryKeys.logs(inventoryId, page, pageSize),
    queryFn: async () => {
      return api.get<InventoryLogsResponse>(
        `/inventory/${inventoryId}/logs?limit=${pageSize}&offset=${
          page * pageSize
        }`,
      );
    },
    enabled: !!inventoryId,
    placeholderData: keepPreviousData,
  });

  return {
    ...query,
    inventoryLogs: query.data?.data ?? [],
    totalCount: query.data?.meta.totalCount ?? 0,
  };
}
