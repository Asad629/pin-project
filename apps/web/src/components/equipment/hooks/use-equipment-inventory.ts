"use client";

import { api } from "@/lib/api";
import type { InventoryListResponse } from "@pin/contracts/entities";
import { equipmentKeys } from "@pin/query-keys";
import { useQuery } from "@tanstack/react-query";

const PAGE_SIZE = 25;

export function useEquipmentInventory(equipmentId: string, page: number = 0) {
  return useQuery<InventoryListResponse>({
    queryKey: equipmentKeys.inventory(equipmentId, page),
    queryFn: async () => {
      const response = await api.get<InventoryListResponse>(
        `/equipment/${equipmentId}/inventory?limit=${PAGE_SIZE}&offset=${page * PAGE_SIZE}`,
      );
      return response;
    },
  });
}

export { PAGE_SIZE as EQUIPMENT_INVENTORY_PAGE_SIZE };
