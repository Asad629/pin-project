import { useLocalSearchParams, useNavigation } from "expo-router";
import React, { useCallback, useLayoutEffect, useState } from "react";
import { Spinner } from "shared/components";
import MapHeaderButtons from "shared/components/navigation/MapHeaderButtons";
import usePinDetails from "src/hooks/pins/usePinDetails";
import BlueDotTracker from "src/shared/components/map/BlueDotTracker";
import SingleLocationMapView from "src/shared/components/map/SingleLocationMapView";

const SeeLocationScreen = () => {
  const { id } = useLocalSearchParams<{ id: string }>();
  const { pin: pinDetails, isLoading } = usePinDetails(id);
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

  if (isLoading || !pinDetails) {
    return <Spinner overlay />;
  }

  const [lat, lng] = pinDetails.coordinates?.split(",").map(Number) || [0, 0];

  return (
    <SingleLocationMapView
      floorId={pinDetails.levelId || ""}
      coordinates={{ x: lat, y: lng }}
      marker={{ type: "pin", department: pinDetails.department }}
      locationName={pinDetails.location?.name || ""}
    >
      <BlueDotTracker
        setZoomToUser={setZoomToUser}
        setCanFocusUser={setCanFocusUser}
      />
    </SingleLocationMapView>
  );
};

export default SeeLocationScreen;
