import type {
  ConditionCounts,
  EquipmentCondition,
  EquipmentListQuery,
} from "@pin/contracts/equipment";
import type { Equipment } from "@pin/database/generated/client";

export type ConditionFilter = EquipmentCondition;

export type EquipmentFiltersParams = EquipmentListQuery;

export type { ConditionCounts };

export interface EquipmentListResponse {
  data: Equipment[];
  totalCount: number;
  counts: ConditionCounts;
}
