import { api } from "@/lib/api";
import type { PinLogsResponse } from "@pin/contracts/entities";
import { pinKeys } from "@pin/query-keys";
import { keepPreviousData, useQuery } from "@tanstack/react-query";

export const PIN_LOGS_PAGE_SIZE = 25;

export function usePinLogs(
  pinId: string,
  page = 0,
  pageSize = PIN_LOGS_PAGE_SIZE,
) {
  const query = useQuery<PinLogsResponse>({
    queryKey: pinKeys.logs(pinId, page, pageSize),
    queryFn: async () => {
      return api.get<PinLogsResponse>(
        `/pins/${pinId}/logs?limit=${pageSize}&offset=${page * pageSize}`,
      );
    },
    enabled: !!pinId,
    placeholderData: keepPreviousData,
  });

  return {
    ...query,
    pinLogs: query.data?.data ?? [],
    totalCount: query.data?.meta.totalCount ?? 0,
  };
}
