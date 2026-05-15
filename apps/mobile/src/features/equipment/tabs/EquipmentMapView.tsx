import type { Equipment } from "@pin/contracts/entities";
import { useState } from "react";
import { StyleSheet, View } from "react-native";
import { Spinner } from "shared/components";
import { MapControlContainer, ZoomResetButton } from "shared/components/map";
import LocationButton from "shared/components/map/LocationButton";
import LevelToggle from "src/features/pins/map/LevelToggle";
import { useLevelActions, useSelectedLevel } from "src/stores";
import { useLevels } from "src/stores/tenantStore";
import EquipmentMap from "./EquipmentMap";

interface EquipmentMapViewProps {
  equipment: Equipment[];
  isLoading: boolean;
  isFetching: boolean;
}

export default function EquipmentMapView({
  equipment,
  isLoading,
  isFetching,
}: EquipmentMapViewProps) {
  const [zoomToUser, setZoomToUser] = useState<(() => void) | null>(null);
  const [resetZoomFunction, setResetZoomFunction] = useState<
    (() => void) | null
  >(null);
  const [canFocusUser, setCanFocusUser] = useState(false);

  const levels = useLevels();
  const selectedLevel = useSelectedLevel();
  const { setSelectedLevel } = useLevelActions();

  const handleFocusUser = () => {
    if (zoomToUser) {
      zoomToUser();
    }
  };

  return (
    <View style={styles.container}>
      {isLoading && <Spinner overlay={true} />}

      <MapControlContainer
        positioning={{ top: 30, zIndex: 2 }}
        buttons={[
          <ZoomResetButton
            key="zoom-reset"
            onPress={() => resetZoomFunction?.()}
          />,
          ...(canFocusUser
            ? [<LocationButton key="location" onPress={handleFocusUser} />]
            : []),
        ]}
      />

      <EquipmentMap
        filteredEquipment={equipment}
        isFetching={isFetching}
        setZoomToUser={setZoomToUser}
        setResetZoom={setResetZoomFunction}
        setCanFocusUser={setCanFocusUser}
      />

      <LevelToggle
        positioning={{ bottom: 200, zIndex: 2 }}
        selectedLevel={selectedLevel}
        setSelectedLevel={setSelectedLevel}
        levels={levels}
      />
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    width: "100%",
  },
});
