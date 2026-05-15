import type { Equipment } from "@pin/contracts/entities";
import type { EquipmentCondition } from "@pin/contracts/equipment";
import { useNavigation } from "expo-router";
import { useCallback, useLayoutEffect, useState } from "react";
import LocationMapSelector from "shared/components/map/LocationMapSelector";
import SearchResultsModal from "shared/components/map/SearchResultsModal";
import MapHeaderButtons from "shared/components/navigation/MapHeaderButtons";
import LinkEquipmentModal from "src/features/create-pin/components/LinkEquipmentModal";
import useCreateSeries from "src/hooks/series/useCreateSeries";
import { useSeriesLocationMap } from "src/hooks/series/useSeriesLocationMap";
import { useThemeColors } from "src/hooks/useThemeColors";
import { getLocationEquipment } from "src/services/locations";
import {
  useNewSeriesActions,
  useNewSeriesState,
} from "src/stores/newSeriesStore";

export default function NewSeriesSelectLocationScreen() {
  const navigation = useNavigation();
  const Colors = useThemeColors();
  const state = useNewSeriesState();
  const { setEquipment } = useNewSeriesActions();
  const { submitSeries, isLoading } = useCreateSeries();
  const [searchQuery, setSearchQueryState] = useState("");
  const [showSearchModal, setShowSearchModal] = useState(false);

  const [showEquipmentModal, setShowEquipmentModal] = useState(false);
  const [locationEquipment, setLocationEquipment] = useState<Equipment[]>([]);
  const [isLoadingEquipment, setIsLoadingEquipment] = useState(false);
  const [isLinkingEquipment, setIsLinkingEquipment] = useState(false);

  const {
    loading,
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
    setSearchQuery: setSearchQueryInMap,
    setLoading,
    levelId,
    mappedinLocationId,
    coordinates,
    setZoomToUser,
    setCanFocusUser,
  } = useSeriesLocationMap({
    initialLocation: state.location
      ? {
          locationName: state.location.locationName || undefined,
          mappedinLocationId: state.location.mappedinLocationId || undefined,
          levelId: state.location.levelId || undefined,
        }
      : null,
    getDepartment: () => state.assignee?.assignedToDepartment || null,
    onSubmit: async ({
      coordinates: coords,
      mappedinLocationId: mLocId,
      levelId: lvlId,
    }) => {
      await submitSeries({
        coordinates: coords.latitude
          ? { latitude: coords.latitude, longitude: coords.longitude }
          : null,
        levelId: lvlId || "",
        mappedinLocationId: mLocId,
      });
    },
  });

  const handleSubmit = async () => {
    if (mappedinLocationId && !state.equipmentId) {
      try {
        setIsLoadingEquipment(true);
        const response = await getLocationEquipment(mappedinLocationId, {
          limit: 50,
        });
        if (response.data.length > 0) {
          setLocationEquipment(response.data);
          setShowEquipmentModal(true);
          return;
        }
      } catch {
        // proceed without linking
      } finally {
        setIsLoadingEquipment(false);
      }
    }

    await originalHandleSubmit();
  };

  const handleEquipmentSkip = async () => {
    setShowEquipmentModal(false);
    await originalHandleSubmit();
  };

  const handleEquipmentSelect = async (
    selectedEquipment: Equipment,
    _newCondition: EquipmentCondition | null,
  ) => {
    setIsLinkingEquipment(true);
    try {
      setEquipment(selectedEquipment);
      await submitSeries(
        {
          coordinates: coordinates.latitude
            ? {
                latitude: coordinates.latitude,
                longitude: coordinates.longitude,
              }
            : null,
          levelId: levelId || "",
          mappedinLocationId,
        },
        selectedEquipment.id,
      );
      setShowEquipmentModal(false);
    } catch (error) {
      console.error("Failed to link equipment:", error);
    } finally {
      setIsLinkingEquipment(false);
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
      navigation.setOptions({ headerRight: undefined });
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
        isLoading={isLoading || isLoadingEquipment}
        isSearching={isSearching}
        results={[]}
        isErrorLocationName={isErrorLocationName}
        handleSubmit={handleSubmit}
        handleSearchResultClick={handleSearchResultClick}
        mapViewRef={mapViewRef}
        locationName={locationName}
        onMapClick={handleMapClick}
        buttonText="Create Series"
        buttonColor={Colors.blue.medium}
        label="SERIES"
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
      <LinkEquipmentModal
        visible={showEquipmentModal}
        equipment={locationEquipment}
        isLoading={isLoadingEquipment || isLinkingEquipment}
        locationName={locationName}
        onSelect={handleEquipmentSelect}
        onSkip={handleEquipmentSkip}
        hideConditionUpdate
        confirmLabel="Create Series"
      />
    </>
  );
}
