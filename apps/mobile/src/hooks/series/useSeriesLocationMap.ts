import type { Department } from "@pin/contracts/entities";
import { useCallback, useEffect, useRef, useState } from "react";
import useMapClickHandler from "../map/useMapClickHandler";
import useMapSearch from "../map/useMapSearch";
import useSearchResultClickHandler from "../map/useSearchResultClickHandler";
import useDebounce from "../shared/useDebounce";

interface Location {
  latitude: number;
  longitude: number;
}

interface LocationData {
  locationName?: string;
  mappedinLocationId?: string;
  levelId?: string;
}

interface UseSeriesLocationMapConfig {
  initialLocation: LocationData | null;
  getDepartment: () => Department | null;
  onSubmit: (params: {
    coordinates: Location;
    locationName: string;
    mappedinLocationId: string | undefined;
    levelId: string | undefined;
  }) => void | Promise<void>;
}

export const useSeriesLocationMap = ({
  initialLocation,
  getDepartment,
  onSubmit,
}: UseSeriesLocationMapConfig) => {
  const mapViewRef = useRef<any>(null);
  const [loading, setLoading] = useState<boolean>(true);
  const [searchQuery, setSearchQuery] = useState<string>("");
  const [locationName, setLocationName] = useState<string>(
    initialLocation?.locationName || "",
  );
  const [coordinates, setCoordinates] = useState<Location>({
    latitude: 0,
    longitude: 0,
  });
  const [mappedinLocationId, setMappedinLocationId] = useState<
    string | undefined
  >(initialLocation?.mappedinLocationId);
  const [selectedLevelId, setSelectedLevelId] = useState<string | undefined>(
    initialLocation?.levelId,
  );
  const [isErrorLocationName, setIsErrorLocationName] = useState<boolean>(true);

  const debouncedSearchQuery = useDebounce(searchQuery, 500);

  const zoomToUserFuncRef = useRef<(() => Promise<void>) | null>(null);
  const [canFocusUser, setCanFocusUserState] = useState<boolean>(false);

  const setZoomToUser = useCallback((func: (() => Promise<void>) | null) => {
    zoomToUserFuncRef.current = func;
  }, []);

  const setCanFocusUser = useCallback((canFocus: boolean) => {
    setCanFocusUserState(canFocus);
  }, []);

  const focusOnUser = useCallback(async () => {
    if (zoomToUserFuncRef.current) {
      await zoomToUserFuncRef.current();
    }
  }, []);

  const { results, setResults, isSearching } = useMapSearch(
    mapViewRef,
    debouncedSearchQuery,
    searchQuery,
  );

  const handleMapClick = useMapClickHandler({
    mapViewRef,
    setCoordinates,
    setLocationName,
    setMappedinLocationId,
    setSelectedLevelId,
    getIconSource: getDepartment,
    mode: "create",
  });

  const handleSearchResultClick = useSearchResultClickHandler({
    mapViewRef,
    setLocationName,
    setMappedinLocationId,
    setSearchQuery,
    setCoordinates,
    setResults,
    setSelectedLevelId,
    getIconSource: getDepartment,
    mode: "create",
  });

  const handleSubmit = async () => {
    if (!locationName.trim() && coordinates.latitude === 0) {
      setIsErrorLocationName(true);
      return;
    }

    await onSubmit({
      coordinates,
      locationName,
      mappedinLocationId,
      levelId: selectedLevelId,
    });
  };

  useEffect(() => {
    const hasValidLocation =
      locationName.trim().length > 0 || coordinates.latitude !== 0;
    setIsErrorLocationName(!hasValidLocation);
  }, [locationName, coordinates.latitude]);

  return {
    loading,
    isLoading: false,
    isSearching,
    results,
    isErrorLocationName,
    handleSubmit,
    handleSearchResultClick,
    mapViewRef,
    locationName,
    handleMapClick,
    canFocusUser,
    focusOnUser,
    setSearchQuery,
    setResults,
    setLoading,
    levelId: selectedLevelId,
    coordinates,
    mappedinLocationId,
    setZoomToUser,
    setCanFocusUser,
  };
};
