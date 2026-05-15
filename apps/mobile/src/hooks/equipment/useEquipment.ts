import type { Equipment } from "@pin/contracts/entities";
import { equipmentKeys } from "@pin/query-keys";
import { useQuery } from "@tanstack/react-query";
import { getEquipment } from "../../services/equipment";

interface UseEquipmentOptions {
  departmentIds?: string[];
}

const useEquipment = (options?: UseEquipmentOptions) => {
  const { departmentIds } = options || {};

  const { data, isLoading, isFetching, refetch } = useQuery<Equipment[]>({
    queryKey: equipmentKeys.byDepartment({ departmentIds }),
    queryFn: () => getEquipment(departmentIds),
    staleTime: 2 * 60 * 1000, // 2 minutes
    gcTime: 10 * 60 * 1000, // 10 minutes
  });

  return {
    data,
    isLoading,
    isFetching,
    refetch,
  };
};

export default useEquipment;
