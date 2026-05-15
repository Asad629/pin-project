import { MapView } from "@mappedin/react-native-sdk";
import { useMapFocused, usePreloadedMapData } from "hooks";
import type { ReactNode } from "react";
import { useMemo } from "react";
import { View } from "react-native";
import { useDefaultLevel } from "src/stores";

interface EntityMapShellProps {
  children: ReactNode;
}

export default function EntityMapShell({ children }: EntityMapShellProps) {
  const mapData = usePreloadedMapData();
  const defaultLevel = useDefaultLevel();
  const isMapReady = useMapFocused();

  const options = useMemo(
    () => ({
      initialFloor: defaultLevel?.mappedinId,
      attribution: { feedback: false },
    }),
    [defaultLevel?.mappedinId],
  );

  if (!mapData) return null;

  return (
    <View
      style={{
        flex: 1,
        opacity: isMapReady ? 1 : 0,
        pointerEvents: isMapReady ? "auto" : "none",
      }}
    >
      <MapView mapData={mapData} options={options}>
        {children}
      </MapView>
    </View>
  );
}
