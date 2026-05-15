import type { PinLog } from "@pin/contracts/entities";
import { pinKeys } from "@pin/query-keys";
import { useQuery } from "@tanstack/react-query";
import { getPinLogs } from "services";

const usePinLogs = (pinId: string) => {
  const {
    data: pinLogs,
    isLoading,
    refetch,
  } = useQuery<PinLog[]>({
    queryKey: pinKeys.logs(pinId),
    queryFn: async () => await getPinLogs(pinId),
    enabled: !!pinId,
  });

  return {
    pinLogs: pinLogs || [],
    isLoading,
    refetch,
  };
};

export default usePinLogs;
