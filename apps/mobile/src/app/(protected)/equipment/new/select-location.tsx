import { useNavigation } from "expo-router";
import React, { useCallback, useLayoutEffect, useState } from "react";
import LocationMapSelector from "shared/components/map/LocationMapSelector";
import SearchResultsModal from "shared/components/map/SearchResultsModal";
import MapHeaderButtons from "shared/components/navigation/MapHeaderButtons";
import { useEquipmentLocationMap } from "src/hooks/equipment/useEquipmentLocationMap";
import { useThemeColors } from "src/hooks/useThemeColors";

const SelectLocationScreen = () => {
  const Colors = useThemeColors();
  const navigation = useNavigation();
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
    equipmentName,
  } = useEquipmentLocationMap();

  const handleSearchChange = (text: string) => {
    setSearchQueryState(text);
    setSearchQueryInMap(text);
  };

  const openSearchModal = useCallback(() => {
    // Clear search query and results when opening the modal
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
        pin={{ title: equipmentName }}
        buttonText="Create Equipment"
        buttonColor={Colors.orange.medium}
        label="EQUIPMENT"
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
