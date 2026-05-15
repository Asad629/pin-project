import type { InventoryListQuery } from "@pin/contracts/inventory";
import type { Inventory } from "@pin/database/generated/client";

export type InventoryFiltersParams = InventoryListQuery;

export interface InventoryListResponse {
  data: Inventory[];
  totalCount: number;
}
