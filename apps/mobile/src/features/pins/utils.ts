import type { OwnershipCounts } from "@pin/contracts/pins";
import { type OwnershipFilter } from "src/stores/filtersStore";

export const getOwnershipCount = (
  ownershipCounts: OwnershipCounts | undefined,
  scope: OwnershipFilter,
): number => {
  if (!ownershipCounts) return 0;

  switch (scope) {
    case "assigned":
      return ownershipCounts.assigned || 0;
    case "following":
      return ownershipCounts.following || 0;
    case "team":
      return ownershipCounts.team || 0;
    case "unassigned":
      return ownershipCounts.unassigned || 0;
    default:
      return 0;
  }
};
