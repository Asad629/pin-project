import type { Department } from "@pin/contracts/entities";
import { useCallback, useEffect, useMemo, useRef, useState } from "react";
import { useDescription, useTitle } from "src/stores";
import { useAssignee } from "src/stores/newPinStore";
import { useSubmitOrUpdatePin } from "../pins";
import usePinDetails from "../pins/usePinDetails";
import useDebounce from "../shared/useDebounce";
import useMapClickHandler from "./useMapClickHandler";
import useMapSearch from "./useMapSearch";
import useSearchResultClickHandler from "./useSearchResultClickHandler";

type MapMode = "create" | "update" | "select-and-back";

interface UsePinMapParams {
  mode: MapMode;
  route: {
    params: { levelId?: string; shortName?: string; pinId?: string };
  };
  navigation: any;
  pinId?: string | null;
  customMarkerRenderer?: (locationName: string) => string;
}

interface Location {
  latitude: number;
  longitude: number;
}

const usePinMap = ({
  mode,
  route,
  navigation,
  pinId: passedPinId,
  customMarkerRenderer,
}: UsePinMapParams) => {
  const { levelId, pinId: routePinId } = route?.params || {};
  const pinId = passedPinId || routePinId;
  const title = useTitle();
  const description = useDescription();
  const assignee = useAssignee();
  const { pin: pinDetails } = usePinDetails(pinId);
  const assignedDepartment = pinDetails?.department;

  const isCreate = mode === "create" || mode === "select-and-back";
  const pin = useMemo(
    () => (isCreate ? { title, description } : pinDetails),
    [isCreate, title, description, pinDetails],
  );

  const dept: Department | null = isCreate
    ? assignee?.assignedToDepartment || null
    : assignedDepartment || null;

  const mapViewRef = useRef<any>(null);
  const [loading, setLoading] = useState<boolean>(true);
  const [searchQuery, setSearchQuery] = useState<string>("");
  const [locationName, setLocationName] = useState<string>("");
  const [mappedinLocationId, setMappedinLocationId] = useState<
    string | undefined
  >();
  const [selectedLevelId, setSelectedLevelId] = useState<string | undefined>(
    levelId,
  );
  const [coordinates, setCoordinates] = useState<Location>({
    latitude: 0,
    longitude: 0,
  });
  const [isErrorLocationName, setIsErrorLocationName] = useState<boolean>(true);
  const debouncedSearchQuery = useDebounce(searchQuery, 500);

  // Focus user state management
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

  const handleSearchResultClick = useSearchResultClickHandler({
    mapViewRef,
    setLocationName,
    setMappedinLocationId,
    setSearchQuery,
    setCoordinates,
    setResults,
    setSelectedLevelId,
    getIconSource: () => dept,
    mode,
    customMarkerRenderer,
  });

  const handleMapClick = useMapClickHandler({
    mapViewRef,
    setCoordinates,
    setLocationName,
    setMappedinLocationId,
    setSelectedLevelId,
    getIconSource: () => dept,
    mode,
    customMarkerRenderer,
  });

  const { submitPin, updatePin, isLoading } = useSubmitOrUpdatePin(
    navigation,
    pinDetails?.id,
  );

  useEffect(() => {
    if (locationName) {
      setIsErrorLocationName(false);
    }
  }, [locationName]);

  const handleSubmit = (
    updateScope?: "this_instance" | "this_and_future",
    equipmentId?: string,
  ): Promise<void> => {
    const hasValidCoordinates =
      coordinates &&
      (coordinates.latitude !== 0 || coordinates.longitude !== 0);

    if (!hasValidCoordinates && !mappedinLocationId) {
      throw new Error(
        "Please select a location from the map or search results",
      );
    }

    const finalLevelId = selectedLevelId || levelId;

    if (isCreate) {
      return submitPin({
        coordinates,
        levelId: finalLevelId,
        mappedinLocationId,
        equipmentId,
      });
    } else {
      return updatePin({
        coordinates,
        levelId: finalLevelId,
        mappedinLocationId,
        updateScope,
      });
    }
  };

  return {
    loading,
    isLoading,
    isSearching,
    results,
    isErrorLocationName,
    handleSubmit,
    handleSearchResultClick,
    mapViewRef,
    handleMapClick,
    locationName,
    setLoading,
    pin,
    canFocusUser,
    focusOnUser,
    searchQuery,
    setSearchQuery,
    setResults,
    setZoomToUser,
    setCanFocusUser,
    levelId: selectedLevelId || levelId,
    coordinates,
    mappedinLocationId,
  };
};

export default usePinMap;
