"use client";

import { api } from "@/lib/api";
import type { Pin } from "@pin/contracts/entities";
import { equipmentKeys } from "@pin/query-keys";
import { useQuery } from "@tanstack/react-query";

const PAGE_SIZE = 25;

export function useEquipmentPins(
  equipmentId: string,
  completed: boolean,
  page: number = 0,
) {
  return useQuery({
    queryKey: equipmentKeys.pins(equipmentId, completed, page),
    queryFn: async () => {
      const response = await api.get<{
        data: Pin[];
        meta: { totalCount: number };
      }>(
        `/equipment/${equipmentId}/pins?completed=${completed}&limit=${PAGE_SIZE}&offset=${page * PAGE_SIZE}`,
      );
      return response;
    },
    enabled: !!equipmentId,
  });
}

export { PAGE_SIZE as EQUIPMENT_PINS_PAGE_SIZE };
