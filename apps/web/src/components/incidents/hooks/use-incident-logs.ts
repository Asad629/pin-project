import { api } from "@/lib/api";
import type { IncidentLogsResponse } from "@pin/contracts/entities";
import { incidentKeys } from "@pin/query-keys";
import { keepPreviousData, useQuery } from "@tanstack/react-query";

export const INCIDENT_LOGS_PAGE_SIZE = 25;

export function useIncidentLogs(
  incidentId: string,
  page = 0,
  pageSize = INCIDENT_LOGS_PAGE_SIZE,
) {
  const query = useQuery<IncidentLogsResponse>({
    queryKey: incidentKeys.logs(incidentId, page, pageSize),
    queryFn: async () => {
      return api.get<IncidentLogsResponse>(
        `/incidents/${incidentId}/logs?limit=${pageSize}&offset=${
          page * pageSize
        }`,
      );
    },
    enabled: !!incidentId,
    placeholderData: keepPreviousData,
  });

  return {
    ...query,
    incidentLogs: query.data?.data ?? [],
    totalCount: query.data?.meta.totalCount ?? 0,
  };
}
