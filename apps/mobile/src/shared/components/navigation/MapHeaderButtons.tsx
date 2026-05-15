import { Feather } from "@expo/vector-icons";
import React from "react";
import { StyleSheet, TouchableOpacity, View } from "react-native";
import { useThemeColors } from "src/hooks/useThemeColors";

interface MapHeaderButtonsProps {
  onSearchPress?: () => void;
  onFocusPress?: () => void;
  showSearch?: boolean;
  showFocus?: boolean;
}

const MapHeaderButtons = ({
  onSearchPress,
  onFocusPress,
  showSearch = false,
  showFocus = false,
}: MapHeaderButtonsProps) => {
  const Colors = useThemeColors();

  if (!showSearch && !showFocus) {
    return null;
  }

  return (
    <View style={styles.container}>
      {showSearch && onSearchPress && (
        <TouchableOpacity
          onPress={onSearchPress}
          hitSlop={{ top: 10, bottom: 10, left: 10, right: 10 }}
          style={styles.button}
        >
          <Feather name="search" size={22} color={Colors.ui.text} />
        </TouchableOpacity>
      )}
      {showFocus && onFocusPress && (
        <TouchableOpacity
          onPress={onFocusPress}
          hitSlop={{ top: 10, bottom: 10, left: 10, right: 10 }}
          style={styles.button}
        >
          <Feather name="navigation" size={22} color={Colors.ui.text} />
        </TouchableOpacity>
      )}
    </View>
  );
};

const styles = StyleSheet.create({
  container: {
    flexDirection: "row",
    alignItems: "center",
  },
  button: {
    paddingHorizontal: 12,
    paddingVertical: 8,
  },
});

export default MapHeaderButtons;
