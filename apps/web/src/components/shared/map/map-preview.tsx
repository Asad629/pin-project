"use client";

import {
  createMarkerHtmlFromConfig,
  type MarkerConfig,
} from "@/components/map/map-utils";
import { Spinner } from "@/components/ui/spinner";
import Colors from "@/lib/colors";
import { useMapConfig } from "@/lib/stores";
import { getMapData, show3dMap } from "@mappedin/mappedin-js";
import { Expand, X } from "lucide-react";
import { useEffect, useRef, useState } from "react";
import { createPortal } from "react-dom";

type MapViewType = Awaited<ReturnType<typeof show3dMap>>;
type MapDataType = Awaited<ReturnType<typeof getMapData>>;

interface MapPreviewProps {
  levelId: string;
  mappedinLocationId?: string;
  coordinates?: string;
  marker?: MarkerConfig;
}

export function MapPreview({
  levelId,
  mappedinLocationId,
  coordinates,
  marker = { type: "location" },
}: MapPreviewProps) {
  const mapConfig = useMapConfig();
  const containerRef = useRef<HTMLDivElement>(null);
  const previewPortalRef = useRef<HTMLDivElement>(null);
  const expandedPortalRef = useRef<HTMLDivElement>(null);
  const mapViewRef = useRef<MapViewType | null>(null);
  const mapDataRef = useRef<MapDataType | null>(null);

  const [isLoading, setIsLoading] = useState(true);
  const [isMapReady, setIsMapReady] = useState(false);
  const [error, setError] = useState("");
  const [isExpanded, setIsExpanded] = useState(false);

  useEffect(() => {
    let destroyed = false;

    const initializeMap = async () => {
      if (!containerRef.current || !mapConfig) return;

      setIsLoading(true);
      setIsMapReady(false);
      setError("");

      try {
        const { mapId, key, secret } = mapConfig;

        const mapData = await getMapData({ mapId, key, secret });
        if (destroyed) return;
        mapDataRef.current = mapData;

        const mapView = await show3dMap(containerRef.current, mapData, {
          initialFloor: levelId,
        });
        if (destroyed) {
          mapView.destroy();
          return;
        }
        mapViewRef.current = mapView;

        const floors = mapData.getByType("floor");
        const selectedFloor = floors?.find(
          (floor: { id: string }) => floor.id === levelId,
        );

        if (selectedFloor) {
          await mapView.setFloor(levelId);
        }

        setTimeout(() => {
          setIsMapReady(true);
        }, 300);

        setIsLoading(false);
      } catch (err) {
        console.error("Failed to initialize map preview:", err);
        setError("Failed to load map preview");
        setIsLoading(false);
      }
    };

    initializeMap();

    return () => {
      destroyed = true;
      setIsMapReady(false);
      if (mapViewRef.current) {
        mapViewRef.current.destroy();
        mapViewRef.current = null;
      }
    };
  }, [mapConfig, levelId]);

  useEffect(() => {
    const mapView = mapViewRef.current;
    const mapData = mapDataRef.current;

    if (!isMapReady || !mapView || !mapData || !mapView.currentFloor) {
      return;
    }

    const setupMapContent = async () => {
      let targetCoordinate: ReturnType<typeof mapView.createCoordinate> | null =
        null;

      if (mappedinLocationId) {
        const enterpriseLocations =
          mapData.getByType("enterprise-location") || [];
        const enterpriseLocation = enterpriseLocations.find(
          (el: { id: string }) => el.id === mappedinLocationId,
        );

        if (enterpriseLocation) {
          const space = enterpriseLocation.spaces?.[0] as
            | {
                center?: { latitude: number; longitude: number };
              }
            | undefined;

          if (space?.center) {
            const allSpaces = mapData.getByType("space") || [];
            allSpaces.forEach((s) =>
              mapView.updateState(s, { color: "initial" }),
            );
            mapView.updateState(
              space as Parameters<typeof mapView.updateState>[0],
              { color: Colors.blue.medium },
            );

            targetCoordinate = mapView.createCoordinate({
              latitude: space.center.latitude,
              longitude: space.center.longitude,
              floorId: levelId,
            });
          }
        }
      } else if (coordinates) {
        const [lat, lng] = coordinates.split(",").map(Number);
        if (!isNaN(lat) && !isNaN(lng)) {
          targetCoordinate = mapView.createCoordinate({
            latitude: lat,
            longitude: lng,
            floorId: levelId,
          });

          // Remove old marker if it exists
          const existingMarkers = mapView.Markers.getAll();
          existingMarkers.forEach((marker) => {
            if (marker.id?.startsWith("pin-preview-marker")) {
              mapView.Markers.remove(marker);
            }
          });

          const markerHtml = createMarkerHtmlFromConfig(marker);

          mapView.Markers.add(targetCoordinate, markerHtml, {
            id: `pin-preview-marker`,
            rank: "always-visible",
          });
        }
      }

      if (targetCoordinate) {
        mapView.Camera.set({
          bearing: mapConfig?.defaultBearing ?? 217,
          pitch: mapConfig?.defaultPitch ?? 0,
          zoomLevel: 18,
        });

        await mapView.Camera.animateTo(
          {
            center: targetCoordinate,
            zoomLevel: 18,
            pitch: mapConfig?.defaultPitch ?? 0,
            bearing: mapConfig?.defaultBearing ?? 217,
          },
          { duration: 500 },
        );
      }
    };

    setupMapContent();
  }, [
    isMapReady,
    mappedinLocationId,
    coordinates,
    levelId,
    marker,
    mapConfig?.defaultBearing,
    mapConfig?.defaultPitch,
  ]);

  // Move map container when expanding/collapsing
  useEffect(() => {
    if (!containerRef.current) return;

    const targetPortal = isExpanded
      ? expandedPortalRef.current
      : previewPortalRef.current;

    if (targetPortal && containerRef.current.parentElement !== targetPortal) {
      targetPortal.appendChild(containerRef.current);
    }
  }, [isExpanded]);

  if (!mapConfig) {
    return null;
  }

  if (error) {
    return (
      <div className="h-[350px] rounded-lg bg-muted flex items-center justify-center">
        <p className="text-sm text-muted-foreground">{error}</p>
      </div>
    );
  }

  return (
    <>
      {/* Normal preview */}
      <div className="relative">
        <div className="h-[350px] rounded-lg overflow-hidden relative">
          <div ref={previewPortalRef} className="w-full h-full">
            {/* Map container - will be moved to expanded portal when needed */}
            <div
              ref={containerRef}
              className="w-full h-full bg-muted"
              style={{ pointerEvents: isExpanded ? "auto" : "none" }}
            >
              {isLoading && (
                <div className="absolute inset-0 flex items-center justify-center bg-muted">
                  <Spinner className="h-6 w-6" />
                </div>
              )}
            </div>
          </div>
        </div>
        <button
          onClick={() => setIsExpanded(true)}
          className="absolute top-2 right-2 p-2 bg-surface rounded-lg shadow-md hover:bg-muted/50 transition-colors z-10"
          style={{ pointerEvents: "auto" }}
          aria-label="Expand map"
        >
          <Expand className="w-4 h-4 text-muted-foreground" />
        </button>
      </div>

      {/* Expanded overlay */}
      {isExpanded &&
        createPortal(
          <div className="fixed inset-0 z-50 bg-black/80 flex items-center justify-center p-4">
            <div className="relative w-[85vw] h-[85vh] bg-surface rounded-lg overflow-hidden">
              <div ref={expandedPortalRef} className="w-full h-full" />
              <button
                onClick={() => setIsExpanded(false)}
                className="absolute top-3 right-3 z-10 p-2 bg-surface rounded-lg shadow-md hover:bg-muted/50 transition-colors"
                aria-label="Close map"
              >
                <X className="w-5 h-5 text-muted-foreground" />
              </button>
            </div>
          </div>,
          document.body,
        )}
    </>
  );
}
