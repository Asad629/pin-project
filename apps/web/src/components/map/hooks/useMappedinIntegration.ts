import { useAuthStore } from "@/lib/stores";
import { getMapData, show3dMap } from "@mappedin/mappedin-js";
import type { AppRouterInstance } from "next/dist/shared/lib/app-router-context.shared-runtime";
import {
  useCallback,
  useEffect,
  useRef,
  useState,
  type RefObject,
} from "react";

type MapViewType = Awaited<ReturnType<typeof show3dMap>>;
type MapDataType = Awaited<ReturnType<typeof getMapData>>;

export type MapViewMode = "pins" | "equipment" | "incidents" | "inventory";

interface MapEntity {
  id: string;
  coordinates?: string | null;
  levelId?: string | null;
}

interface UseMappedinIntegrationParams {
  mapContainerRef: RefObject<HTMLDivElement | null>;
  items: MapEntity[];
  getMarkerHtml: (item: MapEntity) => string;
  selectedLevel: string | null;
  setSelectedLevel: (level: string | null) => void;
  defaultLevel: string | null;
  router: AppRouterInstance;
  onItemSelect: (id: string) => void;
  onOverlappingItems: (items: MapEntity[]) => void;
}

export function useMappedinIntegration({
  mapContainerRef,
  items,
  getMarkerHtml,
  selectedLevel,
  setSelectedLevel,
  defaultLevel,
  router,
  onItemSelect,
  onOverlappingItems,
}: UseMappedinIntegrationParams) {
  const mapViewRef = useRef<MapViewType | null>(null);
  const mapDataRef = useRef<MapDataType | null>(null);
  const entityMapRef = useRef<Map<string, MapEntity>>(new Map());
  const onItemSelectRef = useRef(onItemSelect);
  const onOverlappingItemsRef = useRef(onOverlappingItems);
  const getMarkerHtmlRef = useRef(getMarkerHtml);
  const isRenderingRef = useRef(false);
  const isDestroyedRef = useRef(false);
  const selectedLevelRef = useRef(selectedLevel);

  useEffect(() => {
    selectedLevelRef.current = selectedLevel;
  }, [selectedLevel]);

  useEffect(() => {
    onItemSelectRef.current = onItemSelect;
  }, [onItemSelect]);

  useEffect(() => {
    onOverlappingItemsRef.current = onOverlappingItems;
  }, [onOverlappingItems]);

  useEffect(() => {
    getMarkerHtmlRef.current = getMarkerHtml;
  }, [getMarkerHtml]);

  const [isLoading, setIsLoading] = useState(true);
  const [error, setError] = useState("");
  const [isMapReady, setIsMapReady] = useState(false);

  const createMarker = useCallback(async (item: MapEntity) => {
    const mapView = mapViewRef.current;
    if (!mapView || !item.coordinates || !item.levelId) {
      return null;
    }

    try {
      const [lat, lng] = item.coordinates.split(",").map(Number);
      if (isNaN(lat) || isNaN(lng)) {
        return null;
      }

      const coordinate = mapView.createCoordinate({
        latitude: lat,
        longitude: lng,
        floorId: item.levelId,
      });

      entityMapRef.current.set(item.id, item);

      const markerHtml = getMarkerHtmlRef.current(item);

      const marker = mapView.Markers.add(coordinate, markerHtml, {
        id: item.id,
        interactive: true,
        rank: "always-visible",
      });

      return marker;
    } catch (error) {
      console.warn(`Error creating marker for ${item.id}:`, error);
      return null;
    }
  }, []);

  const renderMarkers = useCallback(async () => {
    const mapView = mapViewRef.current;
    const mapData = mapDataRef.current;

    if (
      !mapView?.Markers ||
      !mapData ||
      !selectedLevel ||
      !mapView.currentFloor
    ) {
      return;
    }

    if (isRenderingRef.current) {
      return;
    }

    isRenderingRef.current = true;

    try {
      mapView.Markers.removeAll();
      entityMapRef.current.clear();

      const itemsWithCoordinates = items.filter((item) => item.coordinates);
      if (itemsWithCoordinates.length > 0) {
        await Promise.all(itemsWithCoordinates.map(createMarker));
      }
    } catch (error) {
      console.warn("Error in renderMarkers:", error);
    } finally {
      isRenderingRef.current = false;
    }
  }, [items, selectedLevel, createMarker]);

  const initializeMap = useCallback(async () => {
    if (!mapContainerRef.current) return;

    setIsLoading(true);
    setError("");

    try {
      const tenant = useAuthStore.getState().tenant;
      if (!tenant || !tenant.mapConfig) {
        throw new Error("Tenant map configuration not found");
      }

      const { mapId, key, secret } = tenant.mapConfig;
      const mapConfig = tenant.mapConfig;

      const mapData = await getMapData({ mapId, key, secret });
      if (isDestroyedRef.current) return;
      mapDataRef.current = mapData;

      const initialFloor =
        selectedLevelRef.current || defaultLevel || undefined;
      const mapView = await show3dMap(mapContainerRef.current, mapData, {
        initialFloor,
      });
      if (isDestroyedRef.current) {
        mapView.destroy();
        return;
      }
      mapViewRef.current = mapView;

      mapView.Camera.set({
        bearing: mapConfig.defaultBearing ?? 217,
        pitch: mapConfig.defaultPitch ?? 0,
        zoomLevel: mapConfig.defaultZoom ?? 15,
      });

      const allSpaces = mapData.getByType("space") || [];
      allSpaces.forEach((space) => {
        mapView.updateState(
          space as unknown as Parameters<typeof mapView.updateState>[0],
          { interactive: true },
        );
      });

      const currentFloorId = mapView.currentFloor?.id;
      if (currentFloorId) {
        setSelectedLevel(currentFloorId);
      }

      mapView.on("floor-change", (event: { floor?: { id?: string } }) => {
        if (event?.floor?.id) {
          setSelectedLevel(event.floor.id);
        }
      });

      mapView.on(
        "click",
        (event: {
          markers?: Array<{ id?: string }>;
          spaces?: Array<{ id: string; name?: string }>;
        }) => {
          if (event.markers && event.markers.length > 0) {
            const clickedItems: MapEntity[] = event.markers
              .map((marker) =>
                marker.id ? entityMapRef.current.get(marker.id) : undefined,
              )
              .filter((item): item is MapEntity => item != null);

            if (clickedItems.length > 0) {
              const unique = Array.from(
                new Map(clickedItems.map((item) => [item.id, item])).values(),
              );
              if (unique.length > 1) {
                onOverlappingItemsRef.current(unique);
              } else {
                onItemSelectRef.current(unique[0].id);
              }
              return;
            }
          }

          if (event.spaces && event.spaces.length > 0) {
            const clickedSpace = event.spaces[0];
            const enterpriseLocations =
              mapData.getByType("enterprise-location") || [];
            const enterpriseLocation = enterpriseLocations.find(
              (el: unknown) => {
                const elTyped = el as { spaces?: Array<{ id: string }> };
                return elTyped.spaces?.some((s) => s.id === clickedSpace.id);
              },
            ) as { id?: string; name?: string } | undefined;

            if (enterpriseLocation?.id) {
              router.push(`/locations/${enterpriseLocation.id}?from=map`);
            }
          }
        },
      );

      setTimeout(() => {
        setIsMapReady(true);
      }, 300);

      setIsLoading(false);
    } catch (err) {
      console.error("Failed to initialize map:", err);
      setError("Failed to load map. Please try again.");
      setIsLoading(false);
    }
  }, [mapContainerRef, defaultLevel, setSelectedLevel, router]);

  useEffect(() => {
    isDestroyedRef.current = false;
    initializeMap();

    return () => {
      isDestroyedRef.current = true;
      setIsMapReady(false);
      if (mapViewRef.current) {
        mapViewRef.current.destroy();
        mapViewRef.current = null;
      }
    };
  }, [initializeMap]);

  useEffect(() => {
    if (isMapReady && !isLoading && mapViewRef.current && mapDataRef.current) {
      renderMarkers();
    }
  }, [items, selectedLevel, renderMarkers, isLoading, isMapReady]);

  const setFloor = useCallback((levelId: string) => {
    if (mapViewRef.current) {
      mapViewRef.current.setFloor(levelId);
    }
  }, []);

  return {
    isLoading,
    error,
    isMapReady,
    setFloor,
  };
}
