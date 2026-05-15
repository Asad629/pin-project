import { MapView, useMap } from "@mappedin/react-native-sdk";
import { setCachedMapData, usePreloadedMapData } from "hooks";
import type { ReactNode } from "react";
import { useEffect, useMemo, useRef } from "react";
import { StyleSheet, View } from "react-native";
import { useThemeColors } from "src/hooks/useThemeColors";
import { useDefaultLevel, useMapConfig } from "src/stores";

interface LocationHighlightMapViewProps {
  mappedinLocationId: string;
  levelId: string;
  children?: ReactNode;
}

const LocationHighlightMapViewContent = ({
  mappedinLocationId,
  levelId,
}: LocationHighlightMapViewProps) => {
  const { mapView, mapData } = useMap();
  const colors = useThemeColors();
  const mapConfig = useMapConfig();
  setCachedMapData(mapData);
  const isMountedRef = useRef(true);
  const highlightedSpaceRef = useRef<any>(null);

  useEffect(() => {
    return () => {
      isMountedRef.current = false;
    };
  }, []);

  useEffect(() => {
    const initializeMap = async () => {
      if (!mapView || !mapData || !mappedinLocationId) {
        return;
      }

      try {
        const floors = mapData.getByType("floor");
        if (!floors) {
          return;
        }

        const selectedFloor = floors.find((floor: any) => floor.id === levelId);

        if (!selectedFloor) {
          return;
        }

        await mapView.setFloor(levelId);
        if (!isMountedRef.current) return;

        const enterpriseLocations =
          mapData.getByType("enterprise-location") || [];
        const enterpriseLocation = enterpriseLocations.find(
          (el: any) => el.id === mappedinLocationId,
        );

        if (!enterpriseLocation) {
          if (isMountedRef.current)
            console.warn("Enterprise location not found in mapData");
          return;
        }

        const space = enterpriseLocation.spaces?.[0];

        if (!space?.center) {
          if (isMountedRef.current)
            console.warn("No space or center found for location");
          return;
        }

        const allSpaces = mapData.getByType("space") || [];
        allSpaces.forEach((s: any) =>
          mapView.updateState(s, { color: "initial" }),
        );
        mapView.updateState(space, { color: colors.blue.medium });
        highlightedSpaceRef.current = space;

        (mapView as any).__EXPERIMENTAL__auto?.();

        const coordinate = await mapView.createCoordinate({
          latitude: space.center.latitude,
          longitude: space.center.longitude,
          floorId: levelId,
        });
        if (!isMountedRef.current) return;

        mapView.Camera.setMinZoomLevel(mapConfig?.minZoom ?? 15);

        await mapView.Camera.animateTo(
          {
            center: coordinate,
            zoomLevel: 19,
            pitch: 0,
            bearing: mapConfig?.defaultBearing ?? 217,
          },
          { duration: 1000 },
        );
      } catch (error) {
        if (isMountedRef.current)
          console.error("Error initializing map:", error);
      }
    };

    initializeMap();

    return () => {
      if (highlightedSpaceRef.current && mapView) {
        mapView.updateState(highlightedSpaceRef.current, { color: "initial" });
        highlightedSpaceRef.current = null;
      }
    };
  }, [
    mapView,
    mapData,
    mappedinLocationId,
    levelId,
    colors.blue.medium,
    mapConfig,
  ]);

  return null;
};

const LocationHighlightMapView = (props: LocationHighlightMapViewProps) => {
  const mapData = usePreloadedMapData();
  const defaultLevel = useDefaultLevel();
  const levelId = props.levelId || defaultLevel?.mappedinId || "";

  const options = useMemo(
    () => ({
      initialFloor: levelId,
      attribution: { feedback: false },
    }),
    [levelId],
  );

  if (!mapData) return null;

  return (
    <View style={styles.container}>
      <MapView mapData={mapData} options={options}>
        <LocationHighlightMapViewContent {...props} levelId={levelId} />
        {props.children}
      </MapView>
    </View>
  );
};

const styles = StyleSheet.create({
  container: {
    flex: 1,
  },
});

export default LocationHighlightMapView;
