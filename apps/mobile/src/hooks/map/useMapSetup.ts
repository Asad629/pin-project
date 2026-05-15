import { useMap, useMapViewEvent } from "@mappedin/react-native-sdk";
import { useCallback, useEffect, useRef } from "react";
import type { ColorPalette } from "shared/colors";
import { setCachedMapData } from "src/hooks/map/mapDataCache";
import useBlueDotLocation from "src/hooks/map/useBlueDotLocation";
import useFetchSvg from "src/hooks/shared/useFetchSvg";
import { useThemeColors } from "src/hooks/useThemeColors";
import { useLevelActions, useMapConfig, useSelectedLevel } from "src/stores";

interface MapControlCallbacks {
  setZoomToUser: (func: (() => void) | null) => void;
  setCanFocusUser: (canFocus: boolean) => void;
  setResetZoom: (func: (() => void) | null) => void;
}

interface MapSetupReturn {
  mapView: any;
  mapData: any;
  selectedLevel: { id?: string; name?: string; shortName?: string } | null;
  isMountedRef: { current: boolean };
  fetchSvg: (url: string | undefined) => Promise<string | null>;
  colors: ColorPalette;
}

export default function useMapSetup({
  setZoomToUser,
  setCanFocusUser,
  setResetZoom,
}: MapControlCallbacks): MapSetupReturn {
  const { mapView, mapData } = useMap();
  const colors = useThemeColors();
  const mapConfig = useMapConfig();
  setCachedMapData(mapData);
  const fetchSvg = useFetchSvg();
  const selectedLevel = useSelectedLevel();
  const { setSelectedLevel } = useLevelActions();
  const isMountedRef = useRef(true);

  useEffect(() => {
    return () => {
      isMountedRef.current = false;
    };
  }, []);

  useEffect(() => {
    const initializeMap = async () => {
      if (!mapView || !mapData) return;
      try {
        await mapView.Camera.set({
          bearing: mapConfig?.defaultBearing ?? 217,
          pitch: mapConfig?.defaultPitch ?? 0,
          zoomLevel: mapConfig?.defaultZoom ?? 15,
        });
        if (!isMountedRef.current) return;

        mapView.Camera.setMinZoomLevel?.(mapConfig?.minZoom ?? 15);

        const currentFloor = mapView.currentFloor;
        setSelectedLevel({
          id: currentFloor?.id,
          name: currentFloor?.name,
          shortName: currentFloor?.shortName,
        });

        (mapView as any).__EXPERIMENTAL__auto?.();
      } catch (error) {
        if (isMountedRef.current)
          console.warn("Error initializing map:", error);
      }
    };
    initializeMap();
  }, [mapView, mapData, setSelectedLevel, mapConfig]);

  const { zoomToUser, canFocusUser } = useBlueDotLocation({ mapView, mapData });

  useEffect(() => {
    setZoomToUser(zoomToUser ? () => zoomToUser : null);
    setCanFocusUser(canFocusUser);
  }, [zoomToUser, canFocusUser, setZoomToUser, setCanFocusUser]);

  const resetZoom = useCallback(async () => {
    if (!mapView) return;
    try {
      await mapView.Camera.animateTo({
        bearing: mapConfig?.defaultBearing ?? 217,
        pitch: mapConfig?.defaultPitch ?? 0,
        zoomLevel: mapConfig?.defaultZoom ?? 15,
      });
    } catch (error) {
      console.warn("Error resetting zoom:", error);
    }
  }, [mapView, mapConfig]);

  useEffect(() => {
    setResetZoom(() => resetZoom);
  }, [resetZoom, setResetZoom]);

  useMapViewEvent("floor-change", async ({ floor }: { floor: any }) => {
    setSelectedLevel({
      id: floor?.id,
      name: floor?.name,
      shortName: floor?.shortName,
    });
  });

  useEffect(() => {
    if (!selectedLevel?.id || !mapView?.setFloor) return;
    const currentFloorId = mapView.currentFloor?.id;
    if (selectedLevel.id !== currentFloorId) {
      mapView.setFloor(selectedLevel.id);
    }
  }, [selectedLevel?.id, mapView]);

  return { mapView, mapData, selectedLevel, isMountedRef, fetchSvg, colors };
}
