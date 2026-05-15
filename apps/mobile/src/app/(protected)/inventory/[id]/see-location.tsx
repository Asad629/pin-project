import { useLocalSearchParams, useNavigation } from "expo-router";
import React, { useCallback, useLayoutEffect, useState } from "react";
import MapHeaderButtons from "shared/components/navigation/MapHeaderButtons";
import { useInventoryDetails } from "src/hooks";
import BlueDotTracker from "src/shared/components/map/BlueDotTracker";
import SingleLocationMapView from "src/shared/components/map/SingleLocationMapView";

const InventoryLocationScreen = () => {
  const { id } = useLocalSearchParams<{ id: string }>();
  const { inventory } = useInventoryDetails(id);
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

  const coordinates = inventory?.coordinates?.split(",").map(Number) || [];
  const coordinatesObj = {
    x: coordinates[0] || 0,
    y: coordinates[1] || 0,
  };

  return (
    <SingleLocationMapView
      floorId={inventory?.levelId || ""}
      coordinates={coordinatesObj}
      marker={{ type: "inventory", inventory }}
      locationName={inventory?.location?.name || inventory?.name}
    >
      <BlueDotTracker
        setZoomToUser={setZoomToUser}
        setCanFocusUser={setCanFocusUser}
      />
    </SingleLocationMapView>
  );
};

export default InventoryLocationScreen;
