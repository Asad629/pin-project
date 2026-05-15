import type { Department } from "@pin/contracts/entities";
import { useCallback } from "react";
import CustomMarker from "shared/components/map/CustomMarker";
import { useThemeColors } from "src/hooks/useThemeColors";
import { mixpanel } from "src/mixpanel";
import useFetchSvg from "../shared/useFetchSvg";

interface Position {
  latitude: number;
  longitude: number;
}

interface UseMapClickHandlerParams {
  mapViewRef: any;
  setCoordinates: (position: Position) => void;
  setLocationName: (name: string) => void;
  setMappedinLocationId: (id: string | undefined) => void;
  setSelectedLevelId?: (levelId: string | undefined) => void;
  getIconSource?: () => Department | null;
  mode?: "create" | "update" | "select-and-back";
  customMarkerRenderer?: (locationName: string) => string;
}

const useMapClickHandler = ({
  mapViewRef,
  setCoordinates,
  setLocationName,
  setMappedinLocationId,
  setSelectedLevelId,
  getIconSource,
  mode = "create",
  customMarkerRenderer,
}: UseMapClickHandlerParams) => {
  const colors = useThemeColors();
  const fetchSvg = useFetchSvg();

  return useCallback(
    async (position, location) => {
      const { mapView, mapData } = mapViewRef.current || {};
      if (!mapView || !mapData) return;

      setCoordinates(position);

      // Clear all space colors using v6 updateState API
      // const allSpaces = mapData.getByType('space') || [];
      // allSpaces.forEach((s: any) => mapView.updateState(s, { color: 'initial' }));

      let locationName = "Unspecified";
      let mappedinLocationId = undefined;
      if (location) {
        locationName = location.name || "Unspecified";
        mappedinLocationId = location.id;
      }

      setLocationName(locationName);
      setMappedinLocationId(mappedinLocationId);

      mixpanel.track("Pin Location Selected", {
        method: "map_click",
        context: mode === "update" ? "edit_pin" : "new_pin",
      });

      // Create coordinate using v6 API
      const floorId = mapView.currentFloor?.id;
      if (!floorId) {
        console.warn("No floor ID available");
        return;
      }

      // Update the selected level ID
      if (setSelectedLevelId) {
        setSelectedLevelId(floorId);
      }

      const coordinate = await mapView.createCoordinate?.({
        latitude: position.latitude,
        longitude: position.longitude,
        floorId,
      });

      if (!coordinate) {
        console.warn("Failed to create coordinate for position:", position);
        return;
      }

      // Remove all markers using v6 API
      try {
        await mapView.Markers?.removeAll?.();
      } catch (e) {
        console.warn("Error removing markers:", e);
      }

      let markerHtml: string;

      if (customMarkerRenderer) {
        markerHtml = customMarkerRenderer(locationName);
      } else {
        const iconData = getIconSource?.();
        const iconSvg = (await fetchSvg(iconData?.icon)) || "";
        markerHtml = CustomMarker(
          iconData,
          iconSvg,
          locationName,
          false,
          colors,
        );
      }

      await mapView.Markers?.add?.(coordinate, markerHtml, {
        placement: "top",
        rank: "always-visible",
        interactive: false,
      });
    },
    [
      mapViewRef,
      setCoordinates,
      setLocationName,
      setMappedinLocationId,
      setSelectedLevelId,
      getIconSource,
      fetchSvg,
      colors,
      mode,
      customMarkerRenderer,
    ],
  );
};

export default useMapClickHandler;
