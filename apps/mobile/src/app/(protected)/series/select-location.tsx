import { useNavigation, useRouter } from "expo-router";
import { useCallback, useLayoutEffect, useState } from "react";
import LocationMapSelector from "shared/components/map/LocationMapSelector";
import SearchResultsModal from "shared/components/map/SearchResultsModal";
import MapHeaderButtons from "shared/components/navigation/MapHeaderButtons";
import { useSeriesLocationMap } from "src/hooks/series/useSeriesLocationMap";
import {
  useCloneSeriesActions,
  useCloneSeriesState,
} from "src/stores/cloneSeriesStore";

const SelectLocationScreen = () => {
  const navigation = useNavigation();
  const router = useRouter();
  const state = useCloneSeriesState();
  const actions = useCloneSeriesActions();
  const [searchQuery, setSearchQueryState] = useState("");
  const [showSearchModal, setShowSearchModal] = useState(false);

  const {
    loading,
    isLoading,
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
    setSearchQuery: setSearchQueryInMap,
    setLoading,
    levelId,
    setZoomToUser,
    setCanFocusUser,
  } = useSeriesLocationMap({
    initialLocation: state.location
      ? {
          locationName: state.location.locationName,
          mappedinLocationId: state.location.mappedinLocationId,
          levelId: state.location.levelId,
        }
      : null,
    getDepartment: () => state.assignee?.department || null,
    onSubmit: ({
      coordinates,
      locationName: locName,
      mappedinLocationId,
      levelId: lvlId,
    }) => {
      actions.setLocation({
        coordinates: coordinates.latitude
          ? `${coordinates.latitude},${coordinates.longitude}`
          : undefined,
        locationName: locName,
        mappedinLocationId,
        levelId: lvlId,
        levelName: undefined,
      });
      router.back();
    },
  });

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
        isLoading={isLoading}
        isSearching={isSearching}
        results={[]}
        isErrorLocationName={isErrorLocationName}
        handleSubmit={handleSubmit}
        handleSearchResultClick={handleSearchResultClick}
        mapViewRef={mapViewRef}
        locationName={locationName}
        onMapClick={handleMapClick}
        buttonText="Confirm Location"
        setLoading={setLoading}
        initialFloorId={levelId as string | undefined}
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

export default SelectLocationScreen;
