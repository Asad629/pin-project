import { Feather } from "@expo/vector-icons";
import React from "react";
import { StyleSheet, Text, TouchableOpacity, View } from "react-native";
import { useThemeColors } from "src/hooks/useThemeColors";

interface LocationHeaderProps {
  locationName: string;
  pinsCount?: number;
  equipmentCount?: number;
  onPinsPress?: () => void;
  onEquipmentPress?: () => void;
}

const LocationHeader = ({
  locationName,
  pinsCount,
  equipmentCount,
  onPinsPress,
  onEquipmentPress,
}: LocationHeaderProps) => {
  const Colors = useThemeColors();
  const showCounts = pinsCount !== undefined || equipmentCount !== undefined;

  return (
    <>
      <View style={[styles.card, { backgroundColor: Colors.ui.card }]}>
        <View style={styles.titleSection}>
          <Text selectable style={[styles.title, { color: Colors.ui.text }]}>
            {locationName}
          </Text>
        </View>
      </View>

      {showCounts && (
        <View style={styles.countsRow}>
          {pinsCount !== undefined && (
            <TouchableOpacity
              style={[styles.countCard, { backgroundColor: Colors.ui.card }]}
              onPress={onPinsPress}
              activeOpacity={0.7}
            >
              <View
                style={[
                  styles.countIconContainer,
                  { backgroundColor: Colors.iconBg.blue },
                ]}
              >
                <Feather name="map-pin" size={20} color={Colors.blue.medium} />
              </View>
              <View>
                <Text style={[styles.countText, { color: Colors.ui.text }]}>
                  {pinsCount}
                </Text>
                <Text
                  style={[styles.labelText, { color: Colors.ui.textSecondary }]}
                >
                  Pins
                </Text>
              </View>
            </TouchableOpacity>
          )}
          {equipmentCount !== undefined && (
            <TouchableOpacity
              style={[styles.countCard, { backgroundColor: Colors.ui.card }]}
              onPress={onEquipmentPress}
              activeOpacity={0.7}
            >
              <View
                style={[
                  styles.countIconContainer,
                  { backgroundColor: Colors.iconBg.orange },
                ]}
              >
                <Feather name="tool" size={20} color={Colors.orange.medium} />
              </View>
              <View>
                <Text style={[styles.countText, { color: Colors.ui.text }]}>
                  {equipmentCount}
                </Text>
                <Text
                  style={[styles.labelText, { color: Colors.ui.textSecondary }]}
                >
                  Equipment
                </Text>
              </View>
            </TouchableOpacity>
          )}
        </View>
      )}
    </>
  );
};

export default LocationHeader;

const styles = StyleSheet.create({
  card: {
    borderRadius: 10,
    padding: 16,
    gap: 16,
  },
  titleSection: {
    flexDirection: "row",
    alignItems: "center",
    gap: 16,
  },
  title: {
    fontSize: 24,
    fontWeight: "600",
  },
  countsRow: {
    flexDirection: "row",
    gap: 12,
  },
  countCard: {
    flex: 1,
    flexDirection: "row",
    alignItems: "center",
    gap: 12,
    borderRadius: 10,
    padding: 16,
  },
  countIconContainer: {
    width: 40,
    height: 40,
    borderRadius: 10,
    justifyContent: "center",
    alignItems: "center",
  },
  countText: {
    fontSize: 24,
    fontWeight: "600",
  },
  labelText: {
    fontSize: 12,
  },
});
