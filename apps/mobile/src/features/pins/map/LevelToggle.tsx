import type { TenantLevel } from "@pin/contracts/entities";
import * as Haptics from "expo-haptics";
import React from "react";
import { StyleSheet, Text, ViewStyle } from "react-native";
import { SharedValue, useAnimatedStyle } from "react-native-reanimated";
import MapControlContainer from "shared/components/map/MapControlContainer";
import VerticalSlidingToggleBase from "shared/components/Toggles/VerticalSlidingToggleBase";
import { useThemeColors } from "src/hooks/useThemeColors";
import { mixpanel } from "src/mixpanel";

interface Level {
  id: string;
  name: string;
  shortName?: string;
}

interface LevelToggleProps {
  positioning?: ViewStyle;
  selectedLevel: Level | null;
  setSelectedLevel: (level: Level) => void;
  animatedBottomSheetHeight?: SharedValue<number>;
  levels: TenantLevel[];
}

const LevelToggle = ({
  positioning,
  selectedLevel,
  setSelectedLevel,
  animatedBottomSheetHeight,
  levels,
}: LevelToggleProps) => {
  const Colors = useThemeColors();

  if (!levels || levels.length === 0) {
    return null;
  }

  const handleLevel = async (levelKey: string) => {
    if (selectedLevel?.id === levelKey) {
      return;
    }

    Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Light);

    const selected = levels.find((level) => level.mappedinId === levelKey);

    mixpanel.track("Level Selected From Map", {
      levelName: selected?.name,
    });

    setSelectedLevel({
      id: levelKey,
      name: selected?.name || "Unknown Level",
      shortName: selected?.shortName || undefined,
    });
  };

  const options = [...levels]
    .sort((a, b) => b.sortOrder - a.sortOrder)
    .map(({ mappedinId, shortName, name }) => ({
      label: shortName || name,
      value: mappedinId,
    }));

  const defaultBottom =
    typeof positioning?.bottom === "number" ? positioning.bottom : 60;

  const animatedStyle = useAnimatedStyle(() => {
    if (!animatedBottomSheetHeight) {
      return { bottom: defaultBottom };
    }
    return {
      bottom: animatedBottomSheetHeight.value + 16,
    };
  });

  const basePositioning = animatedBottomSheetHeight
    ? { ...positioning, bottom: undefined }
    : positioning;

  return (
    <MapControlContainer
      positioning={basePositioning}
      animatedStyle={animatedBottomSheetHeight ? animatedStyle : undefined}
      overflow
      showSeparators={false}
      innerContainerStyle={{ width: "auto" }}
      transparent
    >
      <VerticalSlidingToggleBase
        options={options}
        selectedValue={selectedLevel?.id}
        onValueChange={handleLevel}
        horizontalPadding={8}
        verticalPadding={12}
        renderLabel={(option: { label: string }, active: boolean) => (
          <Text
            style={[
              styles.label,
              { color: Colors.ui.textMuted },
              active && { color: Colors.ui.text, fontWeight: "600" },
            ]}
          >
            {option.label}
          </Text>
        )}
        style={{}}
      />
    </MapControlContainer>
  );
};

const styles = StyleSheet.create({
  label: {
    fontSize: 14,
    fontWeight: "500",
  },
});

export default LevelToggle;
