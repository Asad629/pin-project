import type { Pin } from "@pin/contracts/entities";
import { useLocalSearchParams, useNavigation, useRouter } from "expo-router";
import React, { useCallback, useLayoutEffect, useState } from "react";
import LocationMapSelector from "shared/components/map/LocationMapSelector";
import SearchResultsModal from "shared/components/map/SearchResultsModal";
import {
  RecurringScopeModal,
  UpdateScope,
  formatInstanceDate,
  getEditScopeOptions,
} from "shared/components/modals";
import MapHeaderButtons from "shared/components/navigation/MapHeaderButtons";
import { usePinMap } from "src/hooks";

const EditLocationLevelMapScreen = () => {
  const router = useRouter();
  const navigation = useNavigation();
  const params = useLocalSearchParams();
  const { id: pinId } = useLocalSearchParams<{ id: string }>();
  const [searchQuery, setSearchQueryState] = useState("");
  const [showSearchModal, setShowSearchModal] = useState(false);
  const [showRecurringModal, setShowRecurringModal] = useState(false);
  const [isSubmitting, setIsSubmitting] = useState(false);

  const {
    loading,
    isLoading,
    isSearching,
    results,
    isErrorLocationName,
    handleSubmit: originalHandleSubmit,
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
  } = usePinMap({
    mode: "update",
    route: { params },
    navigation: router,
    pinId,
  });

  const isFullPin = (t: typeof pin): t is Pin => t != null && "id" in t;

  const isChildRecurringPin = isFullPin(pin) && !!pin.recurrenceId;

  // Custom submit handler that checks for recurring pins
  const handleSubmit = async () => {
    if (isChildRecurringPin && !isSubmitting) {
      setShowRecurringModal(true);
    } else {
      await originalHandleSubmit();
    }
  };

  const handleRecurringModalConfirm = async (scope: UpdateScope) => {
    setShowRecurringModal(false);
    setIsSubmitting(true);
    await originalHandleSubmit(scope);
    setIsSubmitting(false);
  };

  const handleRecurringModalCancel = () => {
    setShowRecurringModal(false);
  };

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
        pin={pin}
        buttonText="Update Pin"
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

      {/* Recurring Pin Edit Modal - only for child recurring pins */}
      {isChildRecurringPin && isFullPin(pin) && pin.dueDateTime && (
        <RecurringScopeModal
          visible={showRecurringModal}
          onCancel={handleRecurringModalCancel}
          onConfirm={handleRecurringModalConfirm}
          title="Edit Recurring Pin"
          subtitle="Choose which instances to edit"
          contextTitle="Editing pin location"
          contextDescription="Mapped location and floor selection will be updated for the selected instances."
          options={getEditScopeOptions(formatInstanceDate(pin.dueDateTime))}
          infoText="Past instances will not be affected by your changes"
          confirmButtonText="Update"
        />
      )}
    </>
  );
};

export default EditLocationLevelMapScreen;
