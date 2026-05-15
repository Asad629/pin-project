import type { Equipment } from "@pin/contracts/entities";
import type { EquipmentCondition } from "@pin/contracts/equipment";
import { useLocalSearchParams, useNavigation, useRouter } from "expo-router";
import React, { useCallback, useLayoutEffect, useState } from "react";
import LocationMapSelector from "shared/components/map/LocationMapSelector";
import SearchResultsModal from "shared/components/map/SearchResultsModal";
import MapHeaderButtons from "shared/components/navigation/MapHeaderButtons";
import { toast } from "sonner-native";
import LinkEquipmentModal from "src/features/create-pin/components/LinkEquipmentModal";
import { usePinMap } from "src/hooks";
import { useEquipmentDetails } from "src/hooks/equipment";
import { useThemeColors } from "src/hooks/useThemeColors";
import { getLocationEquipment } from "src/services/locations";
import { useEquipmentId, useNewPinActions } from "src/stores";

export default function NewPinLocationSelector() {
  const router = useRouter();
  const navigation = useNavigation();
  const Colors = useThemeColors();
  const params = useLocalSearchParams<{
    mode?: string;
  }>();
  const [searchQuery, setSearchQueryState] = useState("");
  const [showSearchModal, setShowSearchModal] = useState(false);
  const { setLocation, setEquipmentId } = useNewPinActions();
  const existingEquipmentId = useEquipmentId();

  const [showEquipmentModal, setShowEquipmentModal] = useState(false);
  const [locationEquipment, setLocationEquipment] = useState<Equipment[]>([]);
  const [isLoadingEquipment, setIsLoadingEquipment] = useState(false);
  const [isLinkingEquipment, setIsLinkingEquipment] = useState(false);
  const [pendingEquipmentId, setPendingEquipmentId] = useState<
    string | undefined
  >(undefined);
  const { updateCondition } = useEquipmentDetails(pendingEquipmentId);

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
    coordinates,
    mappedinLocationId,
  } = usePinMap({
    mode: params.mode === "select-and-back" ? "select-and-back" : "create",
    route: { params: params as any },
    navigation: router,
    pinId: null,
  });

  const handleSubmit = async () => {
    if (params.mode === "select-and-back") {
      const coordsString = `${coordinates.latitude},${coordinates.longitude}`;
      setLocation({
        coordinates: coordsString,
        levelId: levelId || null,
        mappedinLocationId: mappedinLocationId || null,
        locationName: locationName || null,
      });
      router.back();
      return;
    }

    if (mappedinLocationId && !existingEquipmentId) {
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
        // If fetching equipment fails, we can still proceed with pin creation without linking equipment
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
    newCondition: EquipmentCondition | null,
  ) => {
    setIsLinkingEquipment(true);
    setPendingEquipmentId(selectedEquipment.id);
    try {
      if (newCondition) {
        await updateCondition({ condition: newCondition });
      }

      setEquipmentId(selectedEquipment.id);
      await originalHandleSubmit(undefined, selectedEquipment.id);
      setShowEquipmentModal(false);
    } catch (error) {
      console.error("Failed to link equipment during pin creation:", error);
      toast.error("Failed to link equipment");
    } finally {
      setPendingEquipmentId(undefined);
      setIsLinkingEquipment(false);
    }
  };

  const buttonText =
    params.mode === "select-and-back" ? "Select Location" : "Create Pin";

  const buttonColor = Colors.blue.medium;

  const label = "PIN";

  const labelColor = undefined;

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
        isLoading={isLoading || isLoadingEquipment}
        isSearching={isSearching}
        results={[]}
        isErrorLocationName={isErrorLocationName}
        handleSubmit={handleSubmit}
        handleSearchResultClick={handleSearchResultClick}
        mapViewRef={mapViewRef}
        locationName={locationName}
        onMapClick={handleMapClick}
        pin={pin}
        buttonText={buttonText}
        buttonColor={buttonColor}
        label={label}
        labelColor={labelColor}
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
      />
    </>
  );
}
