import { useLocalSearchParams, useNavigation, useRouter } from "expo-router";
import React, { useCallback, useLayoutEffect, useState } from "react";
import IncidentMarker from "shared/components/map/IncidentMarker";
import LocationMapSelector from "shared/components/map/LocationMapSelector";
import SearchResultsModal from "shared/components/map/SearchResultsModal";
import MapHeaderButtons from "shared/components/navigation/MapHeaderButtons";
import { toast } from "sonner-native";
import { usePinMap } from "src/hooks";
import { useIncidentDetails } from "src/hooks/incidents";
import { useThemeColors } from "src/hooks/useThemeColors";

const EditIncidentLocationScreen = () => {
  const colors = useThemeColors();
  const router = useRouter();
  const navigation = useNavigation();
  const { id: incidentId } = useLocalSearchParams<{ id: string }>();
  const [searchQuery, setSearchQueryState] = useState("");
  const [showSearchModal, setShowSearchModal] = useState(false);

  const { incident, updateIncident } = useIncidentDetails(incidentId);
  const [isSubmitting, setIsSubmitting] = useState(false);

  const {
    loading,
    isLoading: isMapLoading,
    isSearching,
    results,
    isErrorLocationName,
    handleSearchResultClick,
    mapViewRef,
    locationName,
    handleMapClick,
    canFocusUser,
    focusOnUser,
    pin,
    setSearchQuery: setSearchQueryInMap,
    setLoading,
    setZoomToUser,
    setCanFocusUser,
    levelId,
    coordinates,
    mappedinLocationId,
  } = usePinMap({
    mode: "create",
    route: { params: { levelId: incident?.levelId || undefined } },
    navigation: router,
    pinId: null,
    customMarkerRenderer: () => IncidentMarker(colors),
  });

  const handleSubmit = async () => {
    if (isSubmitting) return;

    const hasValidCoordinates =
      coordinates &&
      (coordinates.latitude !== 0 || coordinates.longitude !== 0);

    if (!hasValidCoordinates && !mappedinLocationId) return;

    setIsSubmitting(true);
    try {
      const coordsString = `${coordinates.latitude},${coordinates.longitude}`;
      await updateIncident({
        incidentId,
        data: {
          coordinates: coordsString,
          mappedinLocationId: mappedinLocationId || undefined,
          levelId: levelId || undefined,
        },
      });
      toast.success("Location updated");
      router.back();
    } catch {
      toast.error("Failed to update location");
    } finally {
      setIsSubmitting(false);
    }
  };

  const handleSearchChange = (text: string) => {
    setSearchQueryState(text);
    setSearchQueryInMap(text);
  };

  const openSearchModal = useCallback(() => {
    setSearchQueryState("");
    setSearchQueryInMap("");
    setShowSearchModal(true);
  }, [setSearchQueryInMap]);

  const handleSearchModalDismiss = () => {
    setShowSearchModal(false);
  };

  const handleSearchResultClickWithModal = (result: any) => {
    handleSearchResultClick(result);
    setShowSearchModal(false);
  };

  useLayoutEffect(() => {
    if (loading) {
      navigation.setOptions({
        headerRight: undefined,
      });
      return;
    }

    navigation.setOptions({
      headerRight: () => (
        <MapHeaderButtons
          showSearch
          showFocus={canFocusUser}
          onSearchPress={openSearchModal}
          onFocusPress={focusOnUser}
        />
      ),
    });
  }, [navigation, canFocusUser, focusOnUser, loading, openSearchModal]);

  return (
    <>
      <LocationMapSelector
        loading={loading}
        isLoading={isSubmitting || isMapLoading}
        isSearching={isSearching}
        results={[]}
        isErrorLocationName={isErrorLocationName}
        handleSubmit={handleSubmit}
        handleSearchResultClick={handleSearchResultClick}
        mapViewRef={mapViewRef}
        locationName={locationName}
        onMapClick={handleMapClick}
        pin={pin}
        buttonText="Update Incident"
        buttonColor={colors.red.medium}
        setLoading={setLoading}
        initialFloorId={(incident?.levelId || levelId) as string | undefined}
        setZoomToUser={setZoomToUser}
        setCanFocusUser={setCanFocusUser}
      />
      <SearchResultsModal
        isVisible={showSearchModal}
        onDismiss={handleSearchModalDismiss}
        searchResults={results}
        onResultPress={handleSearchResultClickWithModal}
        isSearching={isSearching}
        searchQuery={searchQuery}
        onSearchChange={handleSearchChange}
      />
    </>
  );
};

export default EditIncidentLocationScreen;
