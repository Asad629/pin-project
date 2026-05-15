import { Feather } from "@expo/vector-icons";
import type { ReactNode } from "react";
import { Pressable, StyleSheet, View } from "react-native";
import { useThemeColors } from "src/hooks/useThemeColors";

interface MapPreviewCardProps {
  onPress: () => void;
  children: ReactNode;
}

export default function MapPreviewCard({
  onPress,
  children,
}: MapPreviewCardProps) {
  const colors = useThemeColors();

  return (
    <View style={styles.container}>
      <View style={styles.mapContainer}>
        {children}

        <Pressable
          style={({ pressed }) => [
            styles.touchOverlay,
            pressed && styles.touchOverlayPressed,
          ]}
          onPress={onPress}
        >
          <View style={styles.expandButton}>
            <Feather name="maximize-2" size={14} color={colors.gray.dark} />
          </View>
        </Pressable>
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    backgroundColor: "white",
    borderRadius: 10,
    overflow: "hidden",
  },
  mapContainer: {
    height: 200,
    position: "relative",
  },
  touchOverlay: {
    ...StyleSheet.absoluteFillObject,
  },
  touchOverlayPressed: {
    backgroundColor: "rgba(0, 0, 0, 0.05)",
  },
  expandButton: {
    position: "absolute",
    top: 8,
    right: 8,
    backgroundColor: "white",
    borderRadius: 8,
    padding: 8,
    shadowColor: "#000",
    shadowOffset: { width: 0, height: 1 },
    shadowOpacity: 0.15,
    shadowRadius: 3,
    elevation: 3,
  },
});
