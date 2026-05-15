import type {
  ActivePinStatusFilter,
  OwnershipCounts,
  PaginatedResponse,
  PinListQuery,
  PinOwnershipFilter,
  PinPriorityFilter,
} from "@pin/contracts/pins";
import type { Pin } from "@pin/database/generated/client";

export type OwnershipFilter = PinOwnershipFilter;
export type StatusFilter = ActivePinStatusFilter;
export type PriorityFilter = PinPriorityFilter;
export type PinFiltersParams = PinListQuery;

export type { OwnershipCounts };
export type PinListResponse = PaginatedResponse<
  Pin,
  { counts: OwnershipCounts }
>;
