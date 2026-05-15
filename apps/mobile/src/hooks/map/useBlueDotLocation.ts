import { useBlueDot, useBlueDotEvent } from "@mappedin/blue-dot/rn";
import { useCallback, useEffect, useRef, useState } from "react";
import { getDistanceInMeters } from "shared/utils/locationHelpers";

interface UseBlueDotLocationOptions {
  mapView: any;
  mapData: any;
  maxDistanceMeters?: number;
  autoFocus?: boolean;
}

interface UseBlueDotLocationResult {
  isWithinVenueBounds: boolean;
  blueDotCoordinate: { latitude: number; longitude: number } | null;
  zoomToUser: (() => Promise<void>) | null;
  canFocusUser: boolean;
}

const useBlueDotLocation = ({
  mapView,
  mapData,
  maxDistanceMeters = 1609,
  autoFocus = false,
}: UseBlueDotLocationOptions): UseBlueDotLocationResult => {
  const {
    isReady: blueDotReady,
    isEnabled: blueDotEnabled,
    enable: enableBlueDot,
  } = useBlueDot();
  const [isWithinVenueBounds, setIsWithinVenueBounds] = useState(false);
  const [blueDotCoordinate, setBlueDotCoordinate] = useState<{
    latitude: number;
    longitude: number;
  } | null>(null);
  const hasAutoFocusedRef = useRef(false);

  useBlueDotEvent(
    "position-update",
    useCallback(
      (event) => {
        const coordinate = event.coordinate;
        if (!coordinate || !mapData?.mapCenter) return;

        setBlueDotCoordinate({
          latitude: coordinate.latitude,
          longitude: coordinate.longitude,
        });

        const distance = getDistanceInMeters(
          coordinate.latitude,
          coordinate.longitude,
          mapData.mapCenter.latitude,
          mapData.mapCenter.longitude,
        );

        const isInside = distance <= maxDistanceMeters;
        setIsWithinVenueBounds(isInside);
      },
      [mapData, maxDistanceMeters],
    ),
  );

  useEffect(() => {
    if (blueDotReady && !blueDotEnabled) {
      enableBlueDot();
    }
  }, [blueDotReady, blueDotEnabled, enableBlueDot]);

  const zoomToUser = useCallback(async () => {
    if (!mapView?.Camera || !blueDotCoordinate) {
      console.warn("Cannot zoom to user: map or coordinate not available");
      return;
    }

    try {
      const currentFloorId = mapView.currentFloor?.id;
      if (!currentFloorId) {
        console.warn("No current floor to zoom to");
        return;
      }

      const userCoordinate = await mapView.createCoordinate({
        latitude: blueDotCoordinate.latitude,
        longitude: blueDotCoordinate.longitude,
        floorId: currentFloorId,
      });

      await mapView.Camera.animateTo(
        {
          center: userCoordinate,
          zoomLevel: 19,
          pitch: 0,
        },
        { duration: 1000, easing: "ease-in-out" },
      );
    } catch (error) {
      console.warn("Failed to zoom to user:", error);
    }
  }, [mapView, blueDotCoordinate]);

  // Auto-focus on first position update if enabled
  useEffect(() => {
    if (
      autoFocus &&
      !hasAutoFocusedRef.current &&
      isWithinVenueBounds &&
      blueDotCoordinate &&
      zoomToUser &&
      mapView
    ) {
      hasAutoFocusedRef.current = true;
      // Add a small delay to ensure map is fully initialized
      setTimeout(() => {
        zoomToUser();
      }, 500);
    }
  }, [autoFocus, isWithinVenueBounds, blueDotCoordinate, zoomToUser, mapView]);

  const canFocusUser = isWithinVenueBounds && !!blueDotCoordinate;
  return {
    isWithinVenueBounds,
    blueDotCoordinate,
    zoomToUser: canFocusUser ? zoomToUser : null,
    canFocusUser,
  };
};

export default useBlueDotLocation;
