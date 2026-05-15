"use client";

import {
  createMarkerHtmlFromConfig,
  getDefaultLevel,
  getLevelsForMap,
  type MarkerConfig,
} from "@/components/map/map-utils";
import { Button } from "@/components/ui/button";
import { Dialog, DialogContent, DialogTitle } from "@/components/ui/dialog";
import { Input } from "@/components/ui/input";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import { Spinner } from "@/components/ui/spinner";
import { getLevelShortName } from "@/lib/levels";
import { useAuthStore, useMapConfig } from "@/lib/stores";
import { getMapData, show3dMap } from "@mappedin/mappedin-js";
import { Loader2, MapPin, Search, X } from "lucide-react";
import { useCallback, useEffect, useMemo, useRef, useState } from "react";

interface LocationData {
  coordinates: string;
  levelId: string;
  mappedinLocationId: string | null;
}

interface LocationPickerDialogProps {
  open: boolean;
  onOpenChange: (open: boolean) => void;
  onSubmit: (location: LocationData) => Promise<void>;
  marker?: MarkerConfig;
  isSubmitting?: boolean;
  submitButtonText?: string;
}

type MapViewType = Awaited<ReturnType<typeof show3dMap>>;
type MapDataType = Awaited<ReturnType<typeof getMapData>>;

interface SearchResult {
  id: string;
  name: string;
  levelIds: string[];
  spaces?: Array<{
    center?: { latitude: number; longitude: number };
    floor?: { id: string };
  }>;
}

export function LocationPickerDialog({
  open,
  onOpenChange,
  onSubmit,
  marker = { type: "pin" },
  isSubmitting = false,
  submitButtonText = "Create Pin",
}: LocationPickerDialogProps) {
  const [isLoading, setIsLoading] = useState(false);
  const [mapError, setMapError] = useState("");
  const [selectedCoordinates, setSelectedCoordinates] = useState<{
    lat: number;
    lng: number;
    levelId: string;
  } | null>(null);
  const [selectedLocationName, setSelectedLocationName] = useState<
    string | null
  >(null);
  const [selectedMappedinLocationId, setSelectedMappedinLocationId] = useState<
    string | null
  >(null);
  const [searchQuery, setSearchQuery] = useState("");
  const [searchResults, setSearchResults] = useState<SearchResult[]>([]);
  const [isSearching, setIsSearching] = useState(false);

  const mapContainerRef = useRef<HTMLDivElement>(null);
  const mapViewRef = useRef<MapViewType | null>(null);
  const mapDataRef = useRef<MapDataType | null>(null);
  const selectedMarkerRef = useRef<unknown>(null);

  const tenant = useAuthStore((state) => state.tenant);
  const mapConfig = useMapConfig();
  const levels = useMemo(
    () => getLevelsForMap(tenant?.levels),
    [tenant?.levels],
  );
  const defaultLevel = useMemo(
    () => getDefaultLevel(tenant?.levels),
    [tenant?.levels],
  );

  const [selectedLevel, setSelectedLevel] = useState<string>(
    defaultLevel || "",
  );

  useEffect(() => {
    if (defaultLevel && !selectedLevel) {
      setSelectedLevel(defaultLevel);
    }
  }, [defaultLevel, selectedLevel]);

  // Search functionality
  useEffect(() => {
    if (!searchQuery.trim()) {
      setSearchResults([]);
      setIsSearching(false);
      return;
    }

    // Set searching immediately to avoid showing "No results" during debounce
    setIsSearching(true);

    const performSearch = async () => {
      const mapData = mapDataRef.current;
      if (!mapData || !searchQuery.trim()) {
        setSearchResults([]);
        setIsSearching(false);
        return;
      }

      try {
        if (typeof mapData.Search?.enable === "function") {
          await mapData.Search.enable();
        }

        const results = await mapData.Search?.query(searchQuery);
        if (!results) {
          setSearchResults([]);
          setIsSearching(false);
          return;
        }

        const locationResults = results.enterpriseLocations || [];
        const mappedResults = locationResults
          .map((result: unknown) => {
            const location =
              (result as { item?: SearchResult } & Partial<SearchResult>)
                .item || (result as SearchResult);
            if (!location.id || !location.name) return null;
            const floorId = location.spaces?.[0]?.floor?.id;
            const levelIds: string[] =
              location.levelIds || (floorId ? [floorId] : []);

            return {
              id: location.id,
              name: location.name,
              spaces: location.spaces,
              levelIds,
            };
          })
          .filter((item) => item !== null) as SearchResult[];

        setSearchResults(mappedResults);
      } catch (err) {
        console.warn("Error performing search:", err);
        setSearchResults([]);
      } finally {
        setIsSearching(false);
      }
    };

    const timer = setTimeout(performSearch, 300);
    return () => clearTimeout(timer);
  }, [searchQuery]);

  // Map click handler - follows mobile client pattern
  const handleMapClick = useCallback(
    async (
      position: { latitude: number; longitude: number },
      location: { name?: string; id?: string } | null,
    ) => {
      const mapView = mapViewRef.current;
      const mapData = mapDataRef.current;
      if (!mapView || !mapData) return;

      const floorId = mapView.currentFloor?.id;
      if (!floorId) {
        console.warn("No floor ID available");
        return;
      }

      // Set coordinates
      setSelectedCoordinates({
        lat: position.latitude,
        lng: position.longitude,
        levelId: floorId,
      });

      // Set location name and ID
      setSelectedLocationName(location?.name || null);
      setSelectedMappedinLocationId(location?.id || null);

      // Update level if changed
      setSelectedLevel(floorId);

      // Create coordinate
      const coordinate = mapView.createCoordinate({
        latitude: position.latitude,
        longitude: position.longitude,
        floorId,
      });

      if (!coordinate) {
        console.warn("Failed to create coordinate for position:", position);
        return;
      }

      // Remove all markers
      try {
        mapView.Markers?.removeAll?.();
      } catch (e) {
        console.warn("Error removing markers:", e);
      }

      // Create marker based on entity type
      const markerHtml = createMarkerHtmlFromConfig(marker);

      // Add marker
      mapView.Markers?.add?.(coordinate, markerHtml, {
        interactive: false,
        rank: "always-visible",
      });

      selectedMarkerRef.current = coordinate;
    },
    [marker],
  );

  // Handle search result click
  const handleSearchResultClick = useCallback(
    async (result: SearchResult) => {
      const mapView = mapViewRef.current;
      const mapData = mapDataRef.current;
      if (!mapView || !mapData) return;

      const enterpriseLocations =
        mapData.getByType("enterprise-location") || [];
      const enterpriseLocation = enterpriseLocations.find(
        (el: unknown) => (el as { id: string }).id === result.id,
      ) as
        | {
            spaces?: Array<{
              center?: { latitude: number; longitude: number };
            }>;
          }
        | undefined;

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

      // Switch to correct floor if needed
      const levelId = result.levelIds?.[0];
      if (levelId && levelId !== mapView.currentFloor?.id) {
        await mapView.setFloor(levelId);
      }
      const currentFloorId =
        mapView.currentFloor?.id || levelId || selectedLevel;

      // Highlight space
      const allSpaces = mapData.getByType("space") || [];
      allSpaces.forEach((s) =>
        mapView.updateState(
          s as unknown as Parameters<typeof mapView.updateState>[0],
          { color: "initial" },
        ),
      );
      mapView.updateState(
        space as unknown as Parameters<typeof mapView.updateState>[0],
        { color: "#3b82f6" },
      );

      // Remove all markers
      try {
        mapView.Markers?.removeAll?.();
      } catch (e) {
        console.warn("Error removing markers:", e);
      }

      // Create coordinate with current floor
      const coordinate = mapView.createCoordinate({
        latitude: coords.latitude,
        longitude: coords.longitude,
        floorId: currentFloorId,
      });

      if (!coordinate) {
        console.warn("Failed to create coordinate");
        return;
      }

      // Create marker based on entity type
      const markerHtml = createMarkerHtmlFromConfig(marker);

      // Add marker
      mapView.Markers?.add?.(coordinate, markerHtml, {
        interactive: false,
        rank: "always-visible",
      });

      selectedMarkerRef.current = coordinate;

      // Animate camera
      await mapView.Camera.animateTo(
        { center: coordinate, pitch: 0, zoomLevel: 19 },
        { duration: 1000 },
      );

      // Update React state AFTER all map operations are complete
      setSelectedLevel(currentFloorId);
      setSelectedCoordinates({
        lat: coords.latitude,
        lng: coords.longitude,
        levelId: currentFloorId,
      });
      setSelectedLocationName(result.name);
      setSelectedMappedinLocationId(result.id);

      // Clear search
      setSearchQuery("");
    },
    [marker, selectedLevel],
  );

  // Initialize map
  useEffect(() => {
    if (!open) return;

    const initializeMap = async () => {
      if (!mapContainerRef.current || !mapConfig) return;

      setIsLoading(true);
      setMapError("");

      try {
        const { mapId, key, secret } = mapConfig;

        const mapData = await getMapData({ mapId, key, secret });
        mapDataRef.current = mapData;

        const mapView = await show3dMap(mapContainerRef.current, mapData, {
          initialFloor: defaultLevel,
        });
        mapViewRef.current = mapView;

        mapView.Camera.set({
          bearing: mapConfig?.defaultBearing ?? 217,
          pitch: mapConfig?.defaultPitch ?? 0,
          zoomLevel: mapConfig?.defaultZoom ?? 15,
        });

        mapView.Camera.setMinZoomLevel?.(mapConfig?.minZoom ?? 15);

        // Make spaces interactive
        const allSpaces = mapData.getByType("space") || [];
        allSpaces.forEach((space) => {
          mapView.updateState(
            space as unknown as Parameters<typeof mapView.updateState>[0],
            { interactive: true },
          );
        });

        // Enable auto labels
        (
          mapView as unknown as { __EXPERIMENTAL__auto?: () => void }
        ).__EXPERIMENTAL__auto?.();

        // Floor change handler
        mapView.on("floor-change", (event: { floor?: { id?: string } }) => {
          if (event?.floor?.id) {
            setSelectedLevel(event.floor.id);
          }
        });

        // Click handler - following mobile client pattern
        mapView.on(
          "click",
          async (payload: {
            coordinate?: { latitude: number; longitude: number };
            spaces?: Array<{ id: string; name?: string }>;
          }) => {
            if (!payload.coordinate) return;

            const position = {
              latitude: payload.coordinate.latitude,
              longitude: payload.coordinate.longitude,
            };

            const clickedSpace = payload.spaces?.[0];
            let location: { name?: string; id?: string } | null = null;

            if (clickedSpace) {
              const enterpriseLocations =
                mapData.getByType("enterprise-location") || [];
              const enterpriseLocation = enterpriseLocations.find(
                (el: unknown) => {
                  const elTyped = el as { spaces?: Array<{ id: string }> };
                  return elTyped.spaces?.some((s) => s.id === clickedSpace.id);
                },
              ) as { name?: string; id?: string } | undefined;
              if (enterpriseLocation) {
                location = enterpriseLocation;
              } else {
                location = { name: clickedSpace.name, id: undefined };
              }
            }

            await handleMapClick(position, location);
          },
        );

        setIsLoading(false);
      } catch (err) {
        console.error("Failed to initialize map:", err);
        setMapError("Failed to load map. Please try again.");
        setIsLoading(false);
      }
    };

    const timer = setTimeout(initializeMap, 100);

    return () => {
      clearTimeout(timer);
      if (mapViewRef.current) {
        mapViewRef.current.destroy();
        mapViewRef.current = null;
        mapDataRef.current = null;
        selectedMarkerRef.current = null;
      }
    };
  }, [open, defaultLevel, mapConfig, handleMapClick]);

  // Sync map floor when level selector is changed (matches mobile client pattern)
  useEffect(() => {
    const mapView = mapViewRef.current;
    if (!selectedLevel || !mapView?.setFloor) return;

    const currentFloorId = mapView.currentFloor?.id;
    if (selectedLevel !== currentFloorId) {
      mapView.setFloor(selectedLevel);
    }
  }, [selectedLevel]);

  const handleLevelChange = (levelId: string) => {
    setSelectedLevel(levelId);
    setSelectedCoordinates(null);
    setSelectedLocationName(null);
    setSelectedMappedinLocationId(null);
    if (mapViewRef.current) {
      mapViewRef.current.setFloor(levelId);
    }
  };

  const handleConfirm = async () => {
    if (selectedCoordinates && !isSubmitting) {
      await onSubmit({
        coordinates: `${selectedCoordinates.lat},${selectedCoordinates.lng}`,
        levelId: selectedCoordinates.levelId,
        mappedinLocationId: selectedMappedinLocationId,
      });
    }
  };

  const handleOpenChange = (newOpen: boolean) => {
    if (isSubmitting) return;
    onOpenChange(newOpen);
    if (!newOpen) {
      setSelectedCoordinates(null);
      setSelectedLocationName(null);
      setSelectedMappedinLocationId(null);
      setSearchQuery("");
    }
  };

  // Get current level name for display
  const currentLevelName = useMemo(() => {
    return levels.find((l) => l.id === selectedLevel)?.name || "";
  }, [levels, selectedLevel]);

  return (
    <Dialog open={open} onOpenChange={handleOpenChange}>
      <DialogContent
        className="max-w-350! w-[85vw]! h-[85vh] p-0 overflow-hidden border-0 rounded-lg"
        showCloseButton={false}
      >
        <DialogTitle className="sr-only">Select Location</DialogTitle>
        <div className="relative h-full w-full">
          {/* Map Container */}
          <div ref={mapContainerRef} className="w-full h-full bg-muted">
            {isLoading && (
              <div className="absolute inset-0 flex items-center justify-center bg-muted z-10">
                <Spinner className="h-8 w-8" />
              </div>
            )}
            {mapError && (
              <div className="absolute inset-0 flex flex-col items-center justify-center bg-muted z-10">
                <p className="text-red-500 mb-4">{mapError}</p>
                <Button
                  onClick={() => handleOpenChange(false)}
                  variant="outline"
                >
                  Close
                </Button>
              </div>
            )}
          </div>

          {/* Floating Controls - Top Left */}
          <div className="absolute top-4 left-4 z-10 flex items-start gap-3">
            {/* Level Selector */}
            <Select value={selectedLevel} onValueChange={handleLevelChange}>
              <SelectTrigger className="w-50 bg-surface shadow-lg">
                <SelectValue placeholder="Select level" />
              </SelectTrigger>
              <SelectContent>
                {levels.map((level) => (
                  <SelectItem key={level.id} value={level.id}>
                    {level.name}
                  </SelectItem>
                ))}
              </SelectContent>
            </Select>

            {/* Search Bar with Results */}
            <div className="flex flex-col gap-0">
              <div className="relative bg-surface shadow-lg border rounded-md">
                <Search className="absolute left-3 top-1/2 -translate-y-1/2 h-4 w-4 text-muted-foreground/70 z-10" />
                <Input
                  type="text"
                  placeholder="Search locations..."
                  value={searchQuery}
                  onChange={(e) => setSearchQuery(e.target.value)}
                  className="pl-10 w-100 border-0 focus-visible:ring-0"
                />
              </div>

              {/* Searching */}
              {isSearching && (
                <div className="bg-surface rounded-lg shadow-xl border p-4 mt-1">
                  <div className="flex items-center justify-center gap-2">
                    <Spinner className="h-4 w-4" />
                    <p className="text-sm text-muted-foreground">
                      Searching...
                    </p>
                  </div>
                </div>
              )}

              {/* Search Results - directly under search bar */}
              {searchQuery && !isSearching && searchResults.length > 0 && (
                <div className="bg-surface rounded-lg shadow-xl border max-h-75 overflow-y-auto mt-1">
                  <div className="p-2">
                    {searchResults.map((result) => (
                      <button
                        key={result.id}
                        onClick={() => handleSearchResultClick(result)}
                        className="w-full text-left px-4 py-3 hover:bg-muted/50 rounded-md transition-colors flex items-center justify-between gap-3"
                      >
                        <div className="flex items-center gap-3 flex-1 min-w-0">
                          <MapPin className="h-4 w-4 text-muted-foreground/70 shrink-0" />
                          <span className="text-sm font-medium truncate">
                            {result.name}
                          </span>
                        </div>
                        {result.levelIds?.[0] && (
                          <span className="text-sm text-muted-foreground shrink-0">
                            {getLevelShortName(result.levelIds[0]) || ""}
                          </span>
                        )}
                      </button>
                    ))}
                  </div>
                </div>
              )}

              {/* No Results */}
              {searchQuery && !isSearching && searchResults.length === 0 && (
                <div className="bg-surface rounded-lg shadow-xl border p-4 mt-1">
                  <p className="text-sm text-muted-foreground text-center">
                    No locations found
                  </p>
                </div>
              )}
            </div>
          </div>

          {/* Floating Close Button - Top Right */}
          <button
            onClick={() => handleOpenChange(false)}
            disabled={isSubmitting}
            className="absolute top-4 right-4 z-10 p-2 bg-surface rounded-lg shadow-lg border hover:bg-muted/50 transition-colors disabled:opacity-50 disabled:cursor-not-allowed"
            aria-label="Close dialog"
          >
            <X className="w-5 h-5 text-muted-foreground" />
          </button>

          {/* Bottom Info - Location Name and Level */}
          <div className="absolute bottom-6 left-1/2 -translate-x-1/2 z-10 w-full max-w-md px-4">
            <div className="bg-surface rounded-2xl shadow-xl border overflow-hidden">
              <div className="p-4">
                <div
                  className={
                    selectedCoordinates ? "space-y-1 mb-4" : "space-y-1"
                  }
                >
                  <p className="text-xs font-semibold text-muted-foreground uppercase tracking-wider">
                    LOCATION
                  </p>
                  <p className="text-lg font-semibold text-foreground truncate">
                    {selectedCoordinates
                      ? selectedLocationName || "Unspecified Location"
                      : "Select a location"}
                  </p>
                  {selectedCoordinates && currentLevelName && (
                    <p className="text-xs text-muted-foreground">
                      {currentLevelName}
                    </p>
                  )}
                  {!selectedCoordinates && (
                    <p className="text-sm text-muted-foreground/70 mt-1">
                      Tap on the map to select a location
                    </p>
                  )}
                </div>

                {selectedCoordinates && (
                  <Button
                    type="button"
                    onClick={handleConfirm}
                    disabled={isSubmitting}
                    className="w-full rounded-full font-semibold h-11"
                  >
                    {isSubmitting ? (
                      <Loader2 className="h-4 w-4 animate-spin" />
                    ) : (
                      submitButtonText
                    )}
                  </Button>
                )}
              </div>
            </div>
          </div>
        </div>
      </DialogContent>
    </Dialog>
  );
}
