import type { Inventory } from "@pin/contracts/entities";
import { inventoryKeys } from "@pin/query-keys";
import { useQuery } from "@tanstack/react-query";
import { getInventory } from "../../services/inventory";

interface UseInventoryOptions {
  departmentIds?: string[];
}

const useInventory = (options?: UseInventoryOptions) => {
  const { departmentIds } = options || {};

  const { data, isLoading, isFetching, refetch } = useQuery<Inventory[]>({
    queryKey: inventoryKeys.byDepartment({ departmentIds }),
    queryFn: () => getInventory(departmentIds),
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

export default useInventory;
