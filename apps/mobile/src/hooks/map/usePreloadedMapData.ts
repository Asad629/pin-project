import { useMapConfig } from "src/stores/tenantStore";
import { getCachedMapData } from "./mapDataCache";

export default function usePreloadedMapData(): any {
  const mapConfig = useMapConfig();
  const cached = getCachedMapData();
  return cached ?? mapConfig;
}
