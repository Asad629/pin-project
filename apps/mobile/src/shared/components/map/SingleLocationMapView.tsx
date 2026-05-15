import { MapView, useMap } from "@mappedin/react-native-sdk";
import { setCachedMapData, useFetchSvg, usePreloadedMapData } from "hooks";
import type { ReactNode } from "react";
import { useEffect, useMemo, useRef } from "react";
import { StyleSheet, View } from "react-native";
import { useThemeColors } from "src/hooks/useThemeColors";
import { useDefaultLevel, useMapConfig } from "src/stores";
import type { MarkerConfig } from "./markers";
import { resolveMarkerHtml } from "./markers";

interface Coordinates {
  x: number;
  y: number;
}

interface SingleLocationMapViewProps {
  floorId: string;
  coordinates: Coordinates;
  locationName: string;
  marker: MarkerConfig;
  children?: ReactNode;
}

const SingleLocationMapViewContent = ({
  floorId,
  coordinates,
  locationName = "Unspecified",
  marker,
}: SingleLocationMapViewProps) => {
  const { mapView, mapData } = useMap();
  const colors = useThemeColors();
  const mapConfig = useMapConfig();
  setCachedMapData(mapData);
  const fetchSvg = useFetchSvg();
  const isMountedRef = useRef(true);
  const markerRef = useRef<any>(null);

  useEffect(() => {
    return () => {
      isMountedRef.current = false;
    };
  }, []);

  useEffect(() => {
    const initializeMap = async () => {
      if (
        !mapView ||
        !mapData ||
        isNaN(coordinates.x) ||
        isNaN(coordinates.y)
      ) {
        return;
      }

      try {
        const floors = mapData.getByType("floor");

        if (!floors) {
          return;
        }

        const selectedFloor = floors.find((floor: any) => floor.id === floorId);

        if (!selectedFloor) {
          return;
        }

        await mapView.setFloor(floorId);
        if (!isMountedRef.current) return;

        const markerCoordinate = await mapView.createCoordinate({
          latitude: coordinates.x,
          longitude: coordinates.y,
          floorId: floorId,
        });
        if (!isMountedRef.current || !markerCoordinate) return;

        (mapView as any).__EXPERIMENTAL__auto?.();

        const markerHtml = await resolveMarkerHtml(
          marker,
          locationName,
          fetchSvg,
          colors,
        );
        if (!isMountedRef.current) return;

        if (markerRef.current) {
          mapView.Markers.remove(markerRef.current);
        }
        markerRef.current = await mapView.Markers.add(
          markerCoordinate,
          markerHtml,
          {
            placement: "top",
            rank: "always-visible",
          },
        );
        if (!isMountedRef.current) return;

        mapView.Camera?.setMinZoomLevel?.(mapConfig?.minZoom ?? 15);

        await mapView.Camera?.animateTo?.(
          {
            center: markerCoordinate,
            zoomLevel: 17,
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
      if (markerRef.current && mapView) {
        mapView.Markers.remove(markerRef.current);
        markerRef.current = null;
      }
    };
  }, [
    mapView,
    mapData,
    floorId,
    coordinates,
    marker,
    locationName,
    fetchSvg,
    colors,
    mapConfig,
  ]);

  return null;
};

const SingleLocationMapView = (props: SingleLocationMapViewProps) => {
  const mapData = usePreloadedMapData();
  const defaultLevel = useDefaultLevel();
  const floorId = props.floorId || defaultLevel?.mappedinId || "";

  const options = useMemo(
    () => ({
      initialFloor: floorId,
      attribution: { feedback: false },
    }),
    [floorId],
  );

  if (!mapData || !floorId) return null;

  return (
    <View style={styles.container}>
      <MapView mapData={mapData} options={options}>
        <SingleLocationMapViewContent {...props} floorId={floorId} />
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

export default SingleLocationMapView;
