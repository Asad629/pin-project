import { useEffect, useState } from "react";
import { StyleSheet, View } from "react-native";
import { MapControlContainer, ZoomResetButton } from "shared/components/map";
import LocationButton from "shared/components/map/LocationButton";
import LevelToggle from "src/features/pins/map/LevelToggle";
import { useIncidentFilters, useMapIncidents } from "src/hooks/incidents";
import { useDefaultLevel, useLevelActions, useSelectedLevel } from "src/stores";
import { useLevels } from "src/stores/tenantStore";

import IncidentMap from "./IncidentMap";

export default function IncidentsMapView() {
  const [focusUserFunction, setFocusUserFunction] = useState<
    (() => void) | null
  >(null);
  const [resetZoomFunction, setResetZoomFunction] = useState<
    (() => void) | null
  >(null);
  const [canFocusUser, setCanFocusUser] = useState(false);

  const levels = useLevels();
  const defaultLevel = useDefaultLevel();
  const selectedLevel = useSelectedLevel();
  const { setSelectedLevel } = useLevelActions();

  useEffect(() => {
    if (!selectedLevel && defaultLevel) {
      setSelectedLevel({
        id: defaultLevel.mappedinId,
        name: defaultLevel.name,
        shortName: defaultLevel.shortName || undefined,
      });
    }
  }, [selectedLevel, defaultLevel]);

  const filters = useIncidentFilters({ levelId: selectedLevel?.id });
  const { incidents, isFetching } = useMapIncidents(
    filters,
    !!selectedLevel?.id,
  );

  const handleFocusUser = () => {
    if (focusUserFunction) {
      focusUserFunction();
    }
  };

  return (
    <View style={styles.container}>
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
      <IncidentMap
        filteredIncidents={incidents}
        isFetching={isFetching}
        setZoomToUser={setFocusUserFunction}
        setResetZoom={setResetZoomFunction}
        setCanFocusUser={setCanFocusUser}
      />

      <LevelToggle
        positioning={{ top: "30%", zIndex: 2 }}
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
