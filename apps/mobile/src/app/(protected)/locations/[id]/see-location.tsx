import { useLocalSearchParams, useNavigation } from "expo-router";
import React, { useCallback, useLayoutEffect, useState } from "react";
import MapHeaderButtons from "shared/components/navigation/MapHeaderButtons";
import useLocationDetails from "src/hooks/locations/useLocationDetails";
import BlueDotTracker from "src/shared/components/map/BlueDotTracker";
import LocationHighlightMapView from "src/shared/components/map/LocationHighlightMapView";

const LocationSeeLocationScreen = () => {
  const { id } = useLocalSearchParams<{ id: string }>();
  const { data: location } = useLocationDetails(id);
  const navigation = useNavigation();

  const [canFocusUser, setCanFocusUser] = useState(false);
  const [focusOnUser, setFocusOnUser] = useState<(() => Promise<void>) | null>(
    null,
  );

  const setZoomToUser = useCallback((func: (() => Promise<void>) | null) => {
    setFocusOnUser(() => func);
  }, []);

  useLayoutEffect(() => {
    if (!canFocusUser || !focusOnUser) {
      navigation.setOptions({
        headerRight: undefined,
      });
      return;
    }

    navigation.setOptions({
      headerRight: () => (
        <MapHeaderButtons showFocus onFocusPress={focusOnUser} />
      ),
    });
  }, [navigation, canFocusUser, focusOnUser]);

  const levelId = location?.levelIds?.[0] || "";

  return (
    <LocationHighlightMapView
      mappedinLocationId={location?.mappedinLocationId || ""}
      levelId={levelId}
    >
      <BlueDotTracker
        setZoomToUser={setZoomToUser}
        setCanFocusUser={setCanFocusUser}
      />
    </LocationHighlightMapView>
  );
};

export default LocationSeeLocationScreen;
