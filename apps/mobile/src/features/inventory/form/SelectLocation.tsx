import { useLocalSearchParams, useNavigation } from "expo-router";
import React, { useCallback, useLayoutEffect, useState } from "react";
import LocationMapSelector from "shared/components/map/LocationMapSelector";
import SearchResultsModal from "shared/components/map/SearchResultsModal";
import MapHeaderButtons from "shared/components/navigation/MapHeaderButtons";
import { useLocationMap } from "src/hooks/inventory/useLocationMap";
import { useThemeColors } from "src/hooks/useThemeColors";

const SelectLocation = () => {
  const colors = useThemeColors();
  const navigation = useNavigation();
  const [searchQuery, setSearchQueryState] = useState("");
  const [showSearchModal, setShowSearchModal] = useState(false);
  const { id } = useLocalSearchParams();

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
    inventoryName,
  } = useLocationMap();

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
      headerTitle: "Set Inventory Location",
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
        pin={{ title: inventoryName || "New Inventory" }}
        buttonText={id ? "Update Location" : "Create Inventory"}
        buttonColor={colors.green.primary}
        label="INVENTORY"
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

export default SelectLocation;
