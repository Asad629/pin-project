import type {
  FeedItem,
  PinFilters,
  PinListResponse,
} from "@pin/contracts/entities";
import type { OwnershipCounts } from "@pin/contracts/pins";
import { pinKeys } from "@pin/query-keys";
import { getListPins } from "src/services/pins";
import usePaginatedList from "../shared/usePaginatedList";

const DEFAULT_COUNTS: OwnershipCounts = {
  assigned: 0,
  following: 0,
  created: 0,
  unassigned: 0,
  team: 0,
};

function usePinList(filters: PinFilters, enabled = true) {
  const result = usePaginatedList<FeedItem, PinListResponse, OwnershipCounts>({
    queryKey: pinKeys.list(filters),
    fetchFn: (params) => getListPins({ ...filters, ...params }),
    extractItems: (r) => r.data,
    extractTotalCount: (r) => r.meta.totalCount,
    extractPaginationTotal: (r) => r.meta.feedCount ?? r.meta.totalCount,
    extractCounts: (r) => r.meta.counts,
    deduplicateKey: (item) => `${item.itemType}-${item.id}`,
    enabled,
  });

  return {
    feedItems: result.items,
    totalCount: result.totalCount,
    ownershipCounts: result.counts ?? DEFAULT_COUNTS,
    isLoading: result.isLoading,
    isFetching: result.isFetching,
    refetch: result.refetch,
    fetchNextPage: result.fetchNextPage,
    hasNextPage: result.hasNextPage,
    isFetchingNextPage: result.isFetchingNextPage,
  };
}

export default usePinList;
