import { useMapViewEvent } from "@mappedin/react-native-sdk";
import * as Haptics from "expo-haptics";
import { useRouter } from "expo-router";
import { useCallback, useEffect, useMemo, useRef, useState } from "react";
import type { ColorPalette } from "shared/colors";

interface MapEntity {
  id: string;
  coordinates?: string | null;
  levelId?: string | null;
}

type Processed<T> = T & { lat: number; lng: number };

type CreateMarkerHtmlFn<T extends MapEntity> = (
  item: Processed<T>,
  ctx: {
    fetchSvg: (url?: string) => Promise<string | null>;
    colors: ColorPalette;
  },
) => Promise<string> | string;

interface EntityMarkerConfig<T extends MapEntity> {
  items: T[];
  isFetching: boolean;
  createMarkerHtml: CreateMarkerHtmlFn<T>;
  route: string;
  mapView: any;
  mapData: any;
  selectedLevelId: string | undefined;
  isMountedRef: { current: boolean };
  fetchSvg: (url?: string) => Promise<string | null>;
  colors: ColorPalette;
  onOverlapping?: (items: Processed<T>[]) => void;
}

interface EntityMarkerReturn<T extends MapEntity> {
  overlappingItems: Processed<T>[];
  showModal: boolean;
  handleModalDismiss: () => void;
}

export type { CreateMarkerHtmlFn, MapEntity, Processed };

export default function useEntityMarkers<T extends MapEntity>({
  items,
  isFetching,
  createMarkerHtml,
  route,
  mapView,
  mapData,
  selectedLevelId,
  isMountedRef,
  fetchSvg,
  colors,
  onOverlapping,
}: EntityMarkerConfig<T>): EntityMarkerReturn<T> {
  const router = useRouter();
  const [overlappingItems, setOverlappingItems] = useState<Processed<T>[]>([]);
  const [showModal, setShowModal] = useState(false);
  const markerToEntityMap = useRef(new Map<string, Processed<T>>());

  const createMarkerHtmlRef = useRef(createMarkerHtml);
  createMarkerHtmlRef.current = createMarkerHtml;
  const onOverlappingRef = useRef(onOverlapping);
  onOverlappingRef.current = onOverlapping;
  const routeRef = useRef(route);
  routeRef.current = route;

  const processedItems = useMemo(() => {
    if (!items?.length) return [];
    return items
      .filter((item) => Boolean(item.coordinates))
      .map((item) => {
        const [lat, lng] = (item.coordinates || "0,0").split(",").map(Number);
        return { ...item, lat, lng } as Processed<T>;
      });
  }, [items]);

  const createMarker = useCallback(
    async (item: Processed<T>) => {
      try {
        if (!isMountedRef.current || !item.levelId) return null;
        if (selectedLevelId && item.levelId !== selectedLevelId) return null;

        const coordinate = await mapView.createCoordinate({
          latitude: item.lat,
          longitude: item.lng,
          floorId: item.levelId,
        });
        if (!isMountedRef.current) return null;

        const markerHtml = await createMarkerHtmlRef.current(item, {
          fetchSvg,
          colors,
        });
        if (!isMountedRef.current) return null;

        const marker = await mapView.Markers.add(coordinate, markerHtml, {
          placement: "top",
          rank: "always-visible",
          interactive: true,
        });

        if (marker?.id && isMountedRef.current) {
          markerToEntityMap.current.set(marker.id, item);
        }

        return marker;
      } catch (error) {
        if (isMountedRef.current)
          console.warn(`Error creating marker for ${item.id}:`, error);
        return null;
      }
    },
    [mapView, selectedLevelId, fetchSvg, colors, isMountedRef],
  );

  const renderMarkers = useCallback(async () => {
    if (!mapView?.Markers || !mapData || !selectedLevelId) return;
    if (isFetching || !isMountedRef.current) return;

    try {
      await mapView.Markers.removeAll();
      if (!isMountedRef.current) return;
      markerToEntityMap.current.clear();

      const itemsForFloor = processedItems.filter(
        (item) => item.levelId === selectedLevelId,
      );

      await Promise.all(itemsForFloor.map(createMarker));
    } catch (error) {
      if (isMountedRef.current) console.warn("Error in renderMarkers:", error);
    }
  }, [
    processedItems,
    createMarker,
    mapView,
    mapData,
    selectedLevelId,
    isFetching,
    isMountedRef,
  ]);

  useEffect(() => {
    renderMarkers();
  }, [renderMarkers]);

  useMapViewEvent("click", (payload) => {
    if (!payload.markers?.length) return;

    Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Light);

    const clicked = payload.markers
      .map((marker: any) => markerToEntityMap.current.get(marker.id))
      .filter((item: any): item is Processed<T> => item !== undefined);

    const unique = Array.from(
      new Map(clicked.map((item) => [item.id, item])).values(),
    );
    if (unique.length === 0) return;

    if (unique.length > 1) {
      setOverlappingItems(unique);
      setShowModal(true);
      onOverlappingRef.current?.(unique);
    } else {
      router.push(`${routeRef.current}/${unique[0].id}` as any);
    }
  });

  const handleModalDismiss = useCallback(() => {
    setShowModal(false);
    setOverlappingItems([]);
  }, []);

  return { overlappingItems, showModal, handleModalDismiss };
}
