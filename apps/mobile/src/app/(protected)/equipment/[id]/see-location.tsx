import { useLocalSearchParams, useNavigation } from "expo-router";
import React, { useCallback, useLayoutEffect, useState } from "react";
import MapHeaderButtons from "shared/components/navigation/MapHeaderButtons";
import useEquipmentDetails from "src/hooks/equipment/useEquipmentDetails";
import BlueDotTracker from "src/shared/components/map/BlueDotTracker";
import SingleLocationMapView from "src/shared/components/map/SingleLocationMapView";

const EquipmentLocationScreen = () => {
  const { id } = useLocalSearchParams<{ id: string }>();
  const { equipment } = useEquipmentDetails(id);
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

  const coordinates = equipment?.coordinates?.split(",").map(Number) || [];
  const coordinatesObj = {
    x: coordinates[0] || 0,
    y: coordinates[1] || 0,
  };

  return (
    <SingleLocationMapView
      floorId={equipment?.levelId || ""}
      coordinates={coordinatesObj}
      marker={{ type: "equipment", equipment }}
      locationName={equipment?.location?.name || equipment?.name}
    >
      <BlueDotTracker
        setZoomToUser={setZoomToUser}
        setCanFocusUser={setCanFocusUser}
      />
    </SingleLocationMapView>
  );
};

export default EquipmentLocationScreen;
