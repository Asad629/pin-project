import { Feather } from "@expo/vector-icons";
import type { ReactNode } from "react";
import { Pressable, StyleSheet, Text, View } from "react-native";
import { useThemeColors } from "src/hooks/useThemeColors";

interface LocationSectionProps {
  locationName: string;
  hasCoordinates: boolean;
  hasLinkedLocation: boolean;
  onViewMap: () => void;
  onViewLocationDetail: () => void;
  disabled?: boolean;
  mapPreview?: ReactNode;
}

const LocationSection = ({
  locationName,
  hasCoordinates,
  hasLinkedLocation,
  onViewMap,
  onViewLocationDetail,
  disabled = false,
  mapPreview,
}: LocationSectionProps) => {
  const Colors = useThemeColors();
  const canViewMap = hasCoordinates && !disabled;
  const canViewDetail = hasLinkedLocation && !disabled;
  const showMapPreview = !!mapPreview && canViewMap;

  return (
    <View style={[styles.container, { backgroundColor: Colors.ui.card }]}>
      {showMapPreview && (
        <View style={styles.mapPreviewContainer}>
          {mapPreview}
          <Pressable
            style={({ pressed }) => [
              styles.mapTouchOverlay,
              pressed && styles.mapPreviewPressed,
            ]}
            onPress={onViewMap}
          >
            <View
              style={[styles.expandButton, { backgroundColor: Colors.ui.card }]}
            >
              <Feather
                name="maximize-2"
                size={14}
                color={Colors.ui.textSecondary}
              />
            </View>
          </Pressable>
        </View>
      )}

      <View style={styles.headerSection}>
        <View style={styles.headerContent}>
          {canViewDetail && locationName ? (
            <Pressable
              style={({ pressed }) => [
                styles.locationPressable,
                pressed && styles.locationPressed,
              ]}
              onPress={onViewLocationDetail}
            >
              <Text
                style={[
                  styles.locationText,
                  { color: Colors.blue.medium },
                  styles.locationTextWithChevron,
                ]}
                numberOfLines={2}
              >
                {locationName}
              </Text>
              <Feather
                name="chevron-right"
                size={16}
                color={Colors.ui.textMuted}
              />
            </Pressable>
          ) : (
            <Text
              style={[
                styles.locationText,
                { color: Colors.ui.text },
                !locationName && {
                  color: Colors.ui.textMuted,
                  fontWeight: "400",
                },
                disabled && { color: Colors.ui.textMuted },
              ]}
              numberOfLines={2}
            >
              {locationName || "No location set"}
            </Text>
          )}
        </View>
        {!canViewDetail && !showMapPreview && !disabled && locationName && (
          <Feather name="map-pin" size={18} color={Colors.ui.separator} />
        )}
      </View>
    </View>
  );
};

const styles = StyleSheet.create({
  container: {
    borderRadius: 10,
    overflow: "hidden",
  },
  mapPreviewContainer: {
    height: 200,
    position: "relative",
  },
  mapTouchOverlay: {
    ...StyleSheet.absoluteFillObject,
  },
  mapPreviewPressed: {
    backgroundColor: "rgba(0, 0, 0, 0.05)",
  },
  expandButton: {
    position: "absolute",
    top: 8,
    right: 8,
    borderRadius: 8,
    padding: 8,
    shadowColor: "#000",
    shadowOffset: { width: 0, height: 1 },
    shadowOpacity: 0.15,
    shadowRadius: 3,
    elevation: 3,
  },
  headerSection: {
    paddingVertical: 16,
    paddingHorizontal: 16,
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "space-between",
  },
  headerContent: {
    flex: 1,
  },
  locationText: {
    fontSize: 15,
    fontWeight: "500",
    lineHeight: 20,
  },
  locationTextWithChevron: {
    flex: 1,
    paddingRight: 10,
  },
  locationPressable: {
    width: "100%",
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "space-between",
  },
  locationPressed: {
    opacity: 0.7,
  },
});

export default LocationSection;
