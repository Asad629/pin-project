import { useNavigation, useRouter } from "expo-router";
import React, { useCallback, useLayoutEffect, useState } from "react";
import IncidentMarker from "shared/components/map/IncidentMarker";
import LocationMapSelector from "shared/components/map/LocationMapSelector";
import SearchResultsModal from "shared/components/map/SearchResultsModal";
import MapHeaderButtons from "shared/components/navigation/MapHeaderButtons";
import { toast } from "sonner-native";
import { INCIDENT_CONFIG } from "src/features/create-incident/config/incidentConfig";
import { usePinMap } from "src/hooks";
import { useCreateIncident } from "src/hooks/incidents";
import { useThemeColors } from "src/hooks/useThemeColors";
import {
  useNewIncidentActions,
  useNewIncidentState,
} from "src/stores/newIncidentStore";
import { useUserProfile } from "src/stores/userProfileStore";

const SelectLocationScreen = () => {
  const router = useRouter();
  const navigation = useNavigation();
  const Colors = useThemeColors();
  const [searchQuery, setSearchQueryState] = useState("");
  const [showSearchModal, setShowSearchModal] = useState(false);

  const state = useNewIncidentState();
  const actions = useNewIncidentActions();
  const userProfile = useUserProfile();
  const { createIncident, isLoading } = useCreateIncident();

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
    route: { params: {} as any },
    navigation: router,
    pinId: null,
    customMarkerRenderer: () => IncidentMarker(Colors),
  });

  const handleSubmit = async () => {
    if (!userProfile?.id) return;

    const coordsString = `${coordinates.latitude},${coordinates.longitude}`;

    try {
      const result = await createIncident({
        title: state.title.trim(),
        description: state.description.trim() || undefined,
        incidentType: state.incidentType!,
        incidentSubcategory: state.incidentSubcategory ?? undefined,
        reportedById: userProfile.id,
        coordinates: coordsString,
        mappedinLocationId: mappedinLocationId || undefined,
        levelId: levelId || undefined,
        equipmentId: state.equipmentId ?? undefined,
        mediaIds: state.media.filter((m) => m.id).map((m) => m.id!),
        followerIds: state.followers.map((f) => f.id),
        assigneeId: state.assigneeId ?? undefined,
        timeOfCall: state.incidentReport.timeOfCall ?? undefined,
      });

      const incidentId = result.data?.id;
      actions.reset();
      toast.success("Incident created");

      if (incidentId) {
        router.replace(`/(protected)/incidents/${incidentId}`);
      } else {
        router.back();
      }
    } catch {
      toast.error("Failed to create incident");
    }
  };

  const incidentType = state.incidentType ?? "SECURITY";
  const label = `${INCIDENT_CONFIG[incidentType].label.toUpperCase()} INCIDENT`;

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
        isLoading={isLoading || isMapLoading}
        isSearching={isSearching}
        results={[]}
        isErrorLocationName={isErrorLocationName}
        handleSubmit={handleSubmit}
        handleSearchResultClick={handleSearchResultClick}
        mapViewRef={mapViewRef}
        locationName={locationName}
        onMapClick={handleMapClick}
        pin={pin}
        buttonText="Create Incident"
        buttonColor={Colors.red.medium}
        label={label}
        labelColor={Colors.red.medium}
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
