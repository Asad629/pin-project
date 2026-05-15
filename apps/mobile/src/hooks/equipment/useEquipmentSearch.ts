import type { Equipment } from "@pin/contracts/entities";
import { searchEquipment } from "../../services/equipment";
import usePaginatedSearch from "../shared/usePaginatedSearch";

const useEquipmentSearch = (initialQuery = "") =>
  usePaginatedSearch<Equipment>({
    queryKeyPrefix: "equipment-search",
    searchFn: searchEquipment,
    initialQuery,
  });

export default useEquipmentSearch;
