import type { Department } from "@pin/contracts/entities";
import { useCallback } from "react";
import CustomMarker from "shared/components/map/CustomMarker";
import { useThemeColors } from "src/hooks/useThemeColors";
import { mixpanel } from "src/mixpanel";
import useFetchSvg from "../shared/useFetchSvg";

interface UseSearchResultClickHandlerParams {
  mapViewRef: any;
  setLocationName: (name: string) => void;
  setMappedinLocationId: (id: string | undefined) => void;
  setSearchQuery: (query: string) => void;
  setCoordinates: (location: { latitude: number; longitude: number }) => void;
  setResults: (results: any[]) => void;
  setSelectedLevelId?: (levelId: string | undefined) => void;
  getIconSource?: () => Department | null;
  mode?: "create" | "update" | "select-and-back";
  customMarkerRenderer?: (locationName: string) => string;
}

const useSearchResultClickHandler = ({
  mapViewRef,
  setLocationName,
  setMappedinLocationId,
  setSearchQuery,
  setCoordinates,
  setResults,
  setSelectedLevelId,
  getIconSource,
  mode = "create",
  customMarkerRenderer,
}: UseSearchResultClickHandlerParams) => {
  const colors = useThemeColors();
  const fetchSvg = useFetchSvg();

  return useCallback(
    async (location: any) => {
      const { mapView, mapData } = mapViewRef.current || {};
      if (!mapView || !mapData) return;

      setLocationName(location.name);
      setMappedinLocationId(location.id);
      setSearchQuery("");
      setResults([]);

      // Switch to correct floor if needed (levelIds already included from useMapSearch)
      const levelId = location.levelIds?.[0];
      if (levelId && levelId !== mapView.currentFloor?.id) {
        await mapView.setFloor(levelId);
      }
      if (setSelectedLevelId) {
        setSelectedLevelId(levelId);
      }

      const enterpriseLocations =
        mapData.getByType("enterprise-location") || [];
      const enterpriseLocation = enterpriseLocations.find(
        (el: any) => el.id === location.id,
      );

      if (!enterpriseLocation) {
        console.warn("Enterprise location not found in mapData");
        return;
      }

      const space = enterpriseLocation.spaces?.[0];

      if (!space?.center) {
        console.warn("No space or center found for location");
        return;
      }

      const coords = {
        latitude: space.center.latitude,
        longitude: space.center.longitude,
      };
      setCoordinates(coords);

      const allSpaces = mapData.getByType("space") || [];
      allSpaces.forEach((s: any) =>
        mapView.updateState(s, { color: "initial" }),
      );
      mapView.updateState(space, { color: colors.blue.medium });

      await mapView.Markers.removeAll();

      const coordinate = await mapView.createCoordinate({
        latitude: coords.latitude,
        longitude: coords.longitude,
        floorId: mapView.currentFloor.id,
      });

      let markerHtml: string;

      if (customMarkerRenderer) {
        markerHtml = customMarkerRenderer(location.name);
      } else {
        const iconData = getIconSource?.();
        const iconSvg = (await fetchSvg(iconData?.icon)) || "";
        markerHtml = CustomMarker(
          iconData,
          iconSvg,
          location.name,
          false,
          colors,
        );
      }

      await mapView.Markers.add(coordinate, markerHtml, {
        placement: "top",
        rank: "always-visible",
        interactive: false,
      });

      // Pan and zoom camera
      await mapView.Camera.animateTo(
        { center: coordinate, pitch: 0, zoomLevel: 19 },
        { duration: 1000 },
      );

      mixpanel.track("Pin Location Selected", {
        method: "search",
        context: mode === "update" ? "edit_pin" : "new_pin",
      });
    },
    [
      mapViewRef,
      setLocationName,
      setMappedinLocationId,
      setSearchQuery,
      setCoordinates,
      setResults,
      setSelectedLevelId,
      getIconSource,
      fetchSvg,
      mode,
      customMarkerRenderer,
      colors,
    ],
  );
};

export default useSearchResultClickHandler;
