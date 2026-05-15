import { Feather } from "@expo/vector-icons";
import type { LocationData } from "@pin/contracts/entities";
import React from "react";
import { Pressable, StyleSheet, Text, View } from "react-native";
import { Badge } from "shared/components";
import { useThemeColors } from "src/hooks/useThemeColors";
import { useLevels } from "src/stores/tenantStore";
import { getLevelNames } from "src/utils/levels";

const BuildingRow = ({ building }: { building?: string }) => {
  const Colors = useThemeColors();
  if (!building) return null;
  return (
    <View style={styles.infoRow}>
      <View
        style={[
          styles.iconContainer,
          {
            backgroundColor: Colors.iconBg.green,
            borderColor: Colors.green.medium,
            borderWidth: 0.5,
          },
        ]}
      >
        <Feather name="home" color={Colors.green.medium} size={12} />
      </View>
      <Text
        style={[styles.infoText, { color: Colors.ui.textSecondary }]}
        numberOfLines={1}
        ellipsizeMode="tail"
      >
        Building {building}
      </Text>
    </View>
  );
};

const PinsRow = ({ pinsCount }: { pinsCount: number }) => {
  const Colors = useThemeColors();
  if (pinsCount === 0) return null;
  return (
    <View style={styles.infoRow}>
      <View
        style={[
          styles.iconContainer,
          {
            backgroundColor: Colors.iconBg.blue,
            borderColor: Colors.blue.medium,
            borderWidth: 0.5,
          },
        ]}
      >
        <Feather name="map-pin" color={Colors.blue.medium} size={12} />
      </View>
      <Text
        style={[styles.infoText, { color: Colors.ui.textSecondary }]}
        numberOfLines={1}
        ellipsizeMode="tail"
      >
        {pinsCount} pins
      </Text>
    </View>
  );
};

const EquipmentRow = ({ equipmentCount }: { equipmentCount: number }) => {
  const Colors = useThemeColors();
  if (equipmentCount === 0) return null;
  return (
    <View style={styles.infoRow}>
      <View
        style={[
          styles.iconContainer,
          {
            backgroundColor: Colors.iconBg.orange,
            borderColor: Colors.orange.medium,
            borderWidth: 0.5,
          },
        ]}
      >
        <Feather name="tool" color={Colors.orange.medium} size={12} />
      </View>
      <Text
        style={[styles.infoText, { color: Colors.ui.textSecondary }]}
        numberOfLines={1}
        ellipsizeMode="tail"
      >
        {equipmentCount} items
      </Text>
    </View>
  );
};

interface LocationCardProps {
  location: LocationData;
  equipmentCount: number;
  pinsCount: number;
  onPress: () => void;
}

const LocationCard = ({
  location,
  equipmentCount,
  pinsCount,
  onPress,
}: LocationCardProps) => {
  const Colors = useThemeColors();
  const levels = useLevels();
  return (
    <Pressable
      onPress={onPress}
      style={[styles.card, { backgroundColor: Colors.ui.card }]}
    >
      <View style={styles.titleRow}>
        <View style={styles.titleContainer}>
          <Text
            style={[styles.title, { color: Colors.ui.text }]}
            numberOfLines={1}
          >
            {location.name}
          </Text>
        </View>
      </View>
      <BuildingRow building={location.building} />
      <PinsRow pinsCount={pinsCount} />
      <EquipmentRow equipmentCount={equipmentCount} />
      {location.levelIds.length > 0 && (
        <View style={styles.tagsContainer}>
          {getLevelNames(location.levelIds, levels).map((levelName) => (
            <Badge
              key={levelName}
              text={levelName}
              backgroundColor={Colors.ui.separator}
              textColor={Colors.ui.textSecondary}
            />
          ))}
        </View>
      )}
    </Pressable>
  );
};

export default LocationCard;

const styles = StyleSheet.create({
  card: {
    borderRadius: 8,
    padding: 16,
    gap: 10,
  },
  titleRow: {
    flexDirection: "row",
    justifyContent: "space-between",
    alignItems: "flex-start",
  },
  titleContainer: {
    flex: 1,
    marginRight: 10,
  },
  title: {
    fontSize: 16,
    flex: 1,
    marginRight: 10,
    marginBottom: 2,
  },
  infoRow: {
    flexDirection: "row",
    alignItems: "center",
    gap: 8,
  },
  infoText: {
    fontSize: 12,
    flex: 1,
  },
  iconContainer: {
    justifyContent: "center",
    alignItems: "center",
    width: 24,
    height: 24,
    borderRadius: 8,
  },
  tagsContainer: {
    flexDirection: "row",
    flexWrap: "wrap",
    alignItems: "center",
    gap: 6,
    marginTop: 4,
  },
});
