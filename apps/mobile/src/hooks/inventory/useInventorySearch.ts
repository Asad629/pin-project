import type { Inventory } from "@pin/contracts/entities";
import { searchInventory } from "../../services/inventory";
import usePaginatedSearch from "../shared/usePaginatedSearch";

const useInventorySearch = (initialQuery = "") =>
  usePaginatedSearch<Inventory>({
    queryKeyPrefix: "inventory-search",
    searchFn: searchInventory,
    initialQuery,
  });

export default useInventorySearch;
