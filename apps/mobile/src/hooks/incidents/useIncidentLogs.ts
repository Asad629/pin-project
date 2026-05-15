import type { IncidentLog } from "@pin/contracts/entities";
import { incidentKeys } from "@pin/query-keys";
import { useQuery } from "@tanstack/react-query";
import { getIncidentLogs } from "src/services/incidents";

const useIncidentLogs = (incidentId: string) => {
  const {
    data: incidentLogs,
    isLoading,
    refetch,
  } = useQuery<IncidentLog[]>({
    queryKey: incidentKeys.logs(incidentId),
    queryFn: async () => await getIncidentLogs(incidentId),
    enabled: !!incidentId,
  });

  return {
    incidentLogs: incidentLogs || [],
    isLoading,
    refetch,
  };
};

export default useIncidentLogs;
