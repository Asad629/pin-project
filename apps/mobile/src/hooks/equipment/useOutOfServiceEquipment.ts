import type { Equipment, EquipmentFilters } from "@pin/contracts/entities";
import { equipmentKeys } from "@pin/query-keys";
import { useQuery } from "@tanstack/react-query";
import { useMemo } from "react";
import { getEquipmentList } from "src/services/equipment";
import { useUserDepartmentIds } from "src/stores";

export default function useOutOfServiceEquipment() {
  const departmentIds = useUserDepartmentIds();

  const filters: EquipmentFilters = useMemo(
    () => ({
      condition: "OUT_OF_SERVICE",
      departmentIds,
      limit: 5,
      offset: 0,
    }),
    [departmentIds],
  );

  const { data, isLoading, refetch } = useQuery({
    queryKey: equipmentKeys.mobile.outOfServiceOverview(departmentIds),
    queryFn: () => getEquipmentList(filters),
    staleTime: 2 * 60 * 1000,
    gcTime: 10 * 60 * 1000,
    enabled: departmentIds.length > 0,
  });

  const equipment: Equipment[] = data?.data ?? [];
  const outOfServiceCount = data?.meta?.counts?.outOfService ?? 0;

  return { equipment, outOfServiceCount, isLoading, refetch };
}
