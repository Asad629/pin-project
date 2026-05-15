import { useEquipmentList } from "@/components/equipment/hooks/use-equipment";
import { useAuthStore } from "@/lib/stores";
import type { Equipment } from "@pin/contracts/entities";
import { useMemo } from "react";

export function useOutOfServiceEquipment() {
  const departments = useAuthStore((state) => state.user?.departments);

  const filters = useMemo(
    () => ({
      condition: "OUT_OF_SERVICE" as const,
      departmentIds: departments?.map((d) => d.id) ?? [],
      limit: 5,
      offset: 0,
    }),
    [departments],
  );

  const { data, isLoading, refetch } = useEquipmentList(filters);

  const equipment: Equipment[] = data?.data ?? [];
  const outOfServiceCount = data?.counts?.outOfService ?? 0;

  return { equipment, outOfServiceCount, isLoading, refetch };
}
