import { MapView, useMap, useMapViewEvent } from "@mappedin/react-native-sdk";
import {
  setCachedMapData,
  useBlueDotLocation,
  usePreloadedMapData,
} from "hooks";
import React, { useEffect, useMemo, useRef, useState } from "react";
import { ActivityIndicator, StyleSheet, Text, View } from "react-native";
import type { ColorPalette } from "shared/colors";
import BottomInfo from "shared/components/map/BottomInfo";
import SearchResultsList from "shared/components/map/SearchResultsList";
import LevelToggle from "src/features/pins/map/LevelToggle";
import { useThemeColors } from "src/hooks/useThemeColors";
import type { Level } from "src/stores/levelStore";
import {
  useDefaultLevel,
  useLevels,
  useMapConfig,
} from "src/stores/tenantStore";

interface LocationMapSelectorProps {
  loading: boolean;
  isLoading: boolean;
  isSearching?: boolean;
  results: any[];
  isErrorLocationName: boolean;
  handleSubmit: () => void;
  handleSearchResultClick: (result: any) => void;
  mapViewRef: React.RefObject<any>;
  locationName: string;
  onMapClick?: (position: any, location: any) => Promise<void>;
  pin?: any;
  buttonText: string;
  buttonColor?: string;
  label?: string;
  labelColor?: string;
  setLoading?: (loading: boolean) => void;
  initialFloorId?: string;
  selectedLevel?: Level | null;
  onLevelChange?: (level: Level) => void;
  setZoomToUser?: (func: (() => Promise<void>) | null) => void;
  setCanFocusUser?: (canFocus: boolean) => void;
}

interface MapContentProps {
  mapViewRef: React.RefObject<any>;
  onMapClick?: (position: any, location: any) => Promise<void>;
  setLoading?: (loading: boolean) => void;
  selectedLevel?: Level | null;
  onLevelChange?: (level: Level) => void;
  setZoomToUser?: (func: (() => Promise<void>) | null) => void;
  setCanFocusUser?: (canFocus: boolean) => void;
}

const LocationMapSelectorContent = ({
  mapViewRef,
  onMapClick,
  setLoading,
  selectedLevel,
  onLevelChange,
  setZoomToUser,
  setCanFocusUser,
}: MapContentProps) => {
  const { mapView, mapData } = useMap();
  const mapConfig = useMapConfig();
  setCachedMapData(mapData);
  const isMountedRef = useRef(true);

  useEffect(() => {
    return () => {
      isMountedRef.current = false;
    };
  }, []);

  const { zoomToUser, canFocusUser } = useBlueDotLocation({
    mapView,
    mapData,
    autoFocus: true,
  });

  useEffect(() => {
    if (setZoomToUser) {
      setZoomToUser(zoomToUser);
    }
  }, [zoomToUser, setZoomToUser]);

  useEffect(() => {
    if (setCanFocusUser) {
      setCanFocusUser(canFocusUser);
    }
  }, [canFocusUser, setCanFocusUser]);

  useEffect(() => {
    if (!mapView || !mapData) {
      return;
    }
    if (mapViewRef) {
      (mapViewRef as any).current = {
        mapView,
        mapData,
      };
    }
  }, [mapView, mapData, mapViewRef]);

  useEffect(() => {
    if (!mapView || !mapData) {
      return;
    }

    const initializeCamera = async () => {
      try {
        await mapView.Camera?.set?.({
          bearing: mapConfig?.defaultBearing ?? 217,
          pitch: mapConfig?.defaultPitch ?? 0,
          zoomLevel: mapConfig?.defaultZoom ?? 15,
        });
        if (!isMountedRef.current) return;

        mapView.Camera?.setMinZoomLevel?.(mapConfig?.minZoom ?? 15);

        const allSpaces = mapData.getByType?.("space") || [];
        allSpaces.forEach((space: any) => {
          mapView.updateState?.(space, {
            interactive: true,
          });
        });

        (mapView as any).__EXPERIMENTAL__auto?.();
      } catch (error) {
        if (isMountedRef.current)
          console.warn("Error initializing map camera:", error);
      } finally {
        if (setLoading && isMountedRef.current) {
          setLoading(false);
        }
      }
    };

    initializeCamera();
  }, [mapView, mapData, setLoading, mapConfig]);

  useMapViewEvent("floor-change", async ({ floor }: { floor: any }) => {
    if (onLevelChange && floor) {
      onLevelChange({
        id: floor.id,
        name: floor.name,
        shortName: floor.shortName,
      });
    }
  });

  useEffect(() => {
    if (!selectedLevel?.id || !mapView?.setFloor) return;

    const currentFloorId = mapView.currentFloor?.id;
    if (selectedLevel.id !== currentFloorId) {
      mapView.setFloor(selectedLevel.id);
    }
  }, [selectedLevel?.id, mapView]);

  useMapViewEvent("click", async (payload: any) => {
    if (!onMapClick || !payload.coordinate) return;

    const position = {
      latitude: payload.coordinate.latitude,
      longitude: payload.coordinate.longitude,
    };

    const clickedSpace = payload.spaces?.[0];
    let location = null;

    if (clickedSpace) {
      const enterpriseLocations =
        mapData?.getByType?.("enterprise-location") || [];
      const enterpriseLocation = enterpriseLocations.find((el: any) =>
        el.spaces?.some((s: any) => s.id === clickedSpace.id),
      );
      if (enterpriseLocation) {
        location = enterpriseLocation;
      } else {
        location = { name: clickedSpace.name, id: undefined };
      }
    }

    await onMapClick(position, location);
  });

  if (!mapView || !mapData) return null;
  return null;
};

const LocationMapSelector = (props: LocationMapSelectorProps) => {
  const mapData = usePreloadedMapData();
  const levels = useLevels();
  const defaultLevel = useDefaultLevel();
  const colors = useThemeColors();
  const dynamicStyles = useMemo(() => createStyles(colors), [colors]);
  const initialFloor = props.initialFloorId || defaultLevel?.mappedinId || "";
  const initialLevel =
    levels.find((l) => l.mappedinId === initialFloor) || defaultLevel;
  const [selectedLevel, setSelectedLevel] = useState<Level>({
    id: initialLevel?.mappedinId || "",
    name: initialLevel?.name || "",
    shortName: initialLevel?.shortName || undefined,
  });

  const handleLevelChange = (level: Level) => {
    setSelectedLevel(level);
    props.onLevelChange?.(level);
  };

  const options = useMemo(
    () => ({
      initialFloor,
      attribution: { feedback: false },
    }),
    [initialFloor],
  );

  if (!mapData || !initialFloor) {
    return (
      <View style={styles.loadingOverlay}>
        <Text style={dynamicStyles.errorText}>
          Failed to load map configuration.
        </Text>
      </View>
    );
  }

  return (
    <View style={styles.container}>
      <MapView mapData={mapData} options={options}>
        <LocationMapSelectorContent
          mapViewRef={props.mapViewRef}
          onMapClick={props.onMapClick}
          setLoading={props.setLoading}
          selectedLevel={selectedLevel}
          onLevelChange={handleLevelChange}
          setZoomToUser={props.setZoomToUser}
          setCanFocusUser={props.setCanFocusUser}
        />
      </MapView>
      {!props.loading && (
        <>
          <SearchResultsList
            searchResults={props.results}
            onResultPress={props.handleSearchResultClick}
            isSearching={props.isSearching}
          />
          <LevelToggle
            positioning={styles.levelToggle}
            selectedLevel={selectedLevel}
            setSelectedLevel={handleLevelChange}
            levels={levels}
          />
        </>
      )}
      <BottomInfo
        title={props.pin?.title}
        description={props.locationName || ""}
        level={selectedLevel?.name}
        label={props.label}
        labelColor={props.labelColor}
        buttonText={props.buttonText}
        buttonColor={props.buttonColor}
        onButtonPress={props.handleSubmit}
        isLoading={props.isLoading}
        isErrorLocationName={props.isErrorLocationName}
      />
      {props.loading && (
        <View style={styles.loadingOverlay}>
          <ActivityIndicator size="large" color={colors.blue.medium} />
        </View>
      )}
    </View>
  );
};

const createStyles = (colors: ColorPalette) =>
  StyleSheet.create({
    errorText: {
      color: colors.red.medium,
      fontSize: 16,
      textAlign: "center",
      padding: 20,
    },
  });

const styles = StyleSheet.create({
  container: {
    flex: 1,
  },
  levelToggle: {
    position: "absolute",
    right: 16,
    top: "40%",
    zIndex: 2,
  },
  loadingOverlay: {
    ...StyleSheet.absoluteFillObject,
    backgroundColor: "white",
    justifyContent: "center",
    alignItems: "center",
    zIndex: 1000,
  },
});

export default LocationMapSelector;
