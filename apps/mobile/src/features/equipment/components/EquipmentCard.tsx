import { Feather } from "@expo/vector-icons";
import type { Equipment } from "@pin/contracts/entities";
import { Image } from "expo-image";
import { useSvg } from "hooks/shared/useFetchSvg";
import React from "react";
import { Pressable, StyleSheet, Text, View } from "react-native";
import { SvgXml } from "react-native-svg";
import { DepartmentIcon } from "shared/components/Departments";
import OverlappingAvatars from "shared/components/ui/OverlappingAvatars";
import { useThemeColors } from "src/hooks/useThemeColors";
import { useLevels } from "src/stores/tenantStore";
import { formatLocationWithLevel } from "src/utils/levels";
import { getConditionColor, getConditionLabel } from "../utils";

const DepartmentsRow = ({
  departments,
}: {
  departments: any[] | undefined;
}) => {
  const Colors = useThemeColors();
  if (!departments || departments.length === 0) return null;

  if (departments.length === 1) {
    const dept = departments[0];
    return (
      <View style={styles.infoRow}>
        <DepartmentIcon
          department={dept}
          containerSize={24}
          size={12}
          containerStyle={{ borderRadius: 8 }}
        />
        <Text
          style={[styles.infoText, { color: Colors.ui.textSecondary }]}
          numberOfLines={1}
          ellipsizeMode="tail"
        >
          {dept.name}
        </Text>
      </View>
    );
  }

  return (
    <OverlappingAvatars size={24} maxVisible={5} overlap={-8}>
      {departments.map((dept) => (
        <DepartmentIcon
          key={dept.id}
          department={dept}
          containerSize={24}
          size={12}
          showBorder
          borderWidth={1.5}
          borderColor={Colors.ui.card}
        />
      ))}
    </OverlappingAvatars>
  );
};

const EquipmentTypeRow = ({ equipmentType }: { equipmentType: any }) => {
  const Colors = useThemeColors();
  const svgData = useSvg(equipmentType?.icon);
  const backgroundColor = equipmentType?.color || Colors.orange.medium;

  if (!equipmentType) return null;

  const renderIcon = () => {
    if (svgData) {
      return <SvgXml xml={svgData} width={12} height={12} />;
    }
    return <Feather name="tool" color={Colors.orange.medium} size={12} />;
  };

  return (
    <View style={styles.infoRow}>
      <View
        style={[
          styles.iconContainer,
          {
            backgroundColor: svgData ? backgroundColor : Colors.iconBg.orange,
            borderColor: svgData ? undefined : Colors.orange.medium,
            borderWidth: svgData ? 0 : 0.5,
          },
        ]}
      >
        {renderIcon()}
      </View>
      <Text
        style={[styles.infoText, { color: Colors.ui.textSecondary }]}
        numberOfLines={1}
        ellipsizeMode="tail"
      >
        {equipmentType.name}
      </Text>
    </View>
  );
};

const ConditionRow = ({ condition }: { condition: any }) => {
  const Colors = useThemeColors();
  if (!condition) return null;
  const conditionColor = getConditionColor(condition, Colors);
  return (
    <View style={styles.infoRow}>
      <View
        style={[
          styles.iconContainer,
          {
            backgroundColor: conditionColor.backgroundColor,
            borderColor: conditionColor.textColor,
            borderWidth: 0.5,
          },
        ]}
      >
        <Feather name="activity" color={conditionColor.textColor} size={12} />
      </View>
      <Text
        style={[styles.infoText, { color: conditionColor.textColor }]}
        numberOfLines={1}
        ellipsizeMode="tail"
      >
        {getConditionLabel(condition)}
      </Text>
    </View>
  );
};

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
        {`Building ${building}`}
      </Text>
    </View>
  );
};

interface EquipmentCardProps {
  equipment: Equipment;
  onPress: () => void;
  onClear?: () => void;
  sectionTitle?: string;
  subtitle?: string;
}

const EquipmentCard = ({
  equipment,
  onPress,
  onClear,
  sectionTitle,
  subtitle,
}: EquipmentCardProps) => {
  const Colors = useThemeColors();
  const levels = useLevels();
  return (
    <Pressable
      onPress={onPress}
      style={[
        styles.card,
        { backgroundColor: Colors.ui.card, borderColor: Colors.ui.separator },
      ]}
    >
      {sectionTitle && (
        <View style={styles.headerRow}>
          <Text style={[styles.titleLabel, { color: Colors.ui.textSecondary }]}>
            {sectionTitle}
          </Text>
          <Feather
            name="chevron-right"
            size={18}
            color={Colors.ui.textSecondary}
          />
        </View>
      )}
      <View style={styles.titleRow}>
        <View style={styles.titleContainer}>
          <Text
            style={[styles.title, { color: Colors.ui.text }]}
            numberOfLines={1}
          >
            {equipment.name}
          </Text>
          {(equipment.location?.name || equipment.levelId) && (
            <Text
              style={[
                styles.locationSubtitle,
                { color: Colors.ui.textSecondary },
              ]}
              numberOfLines={1}
            >
              {formatLocationWithLevel(
                equipment.location?.name,
                equipment.levelId,
                levels,
              )}
            </Text>
          )}
        </View>
        {subtitle && (
          <Text
            style={[styles.distanceSubtitle, { color: Colors.blue.medium }]}
            numberOfLines={1}
          >
            {subtitle}
          </Text>
        )}
        {onClear && (
          <Pressable
            onPress={onClear}
            hitSlop={{ top: 4, bottom: 4, left: 4, right: 4 }}
            style={({ pressed }) => [{ opacity: pressed ? 0.5 : 1 }]}
          >
            <Feather name="x" size={16} color={Colors.orange.medium} />
          </Pressable>
        )}
      </View>
      <EquipmentTypeRow equipmentType={equipment.equipmentType} />
      <DepartmentsRow departments={equipment.departments} />
      <BuildingRow building={equipment.location?.building} />
      <ConditionRow condition={equipment.condition} />
      {equipment.manufacturer && (
        <View style={styles.manufacturerContainer}>
          {equipment.manufacturer.logo && (
            <View
              style={[styles.logoWrapper, { backgroundColor: Colors.ui.card }]}
            >
              <Image
                source={{ uri: equipment.manufacturer.logo }}
                style={styles.manufacturerLogo}
                contentFit="contain"
              />
            </View>
          )}
        </View>
      )}
    </Pressable>
  );
};

export default EquipmentCard;

const styles = StyleSheet.create({
  card: {
    borderRadius: 10,
    borderWidth: 1,
    padding: 16,
    gap: 10,
  },
  title: {
    fontSize: 16,
    flex: 1,
    marginRight: 10,
    marginBottom: 2,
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
  locationSubtitle: {
    fontSize: 12,
    marginTop: 2,
  },
  distanceSubtitle: {
    fontSize: 12,
    fontWeight: "500",
    marginLeft: 8,
    alignSelf: "flex-start",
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
  headerRow: {
    flexDirection: "row",
    justifyContent: "space-between",
    alignItems: "center",
  },
  titleLabel: {
    fontSize: 14,
  },
  manufacturerContainer: {
    position: "absolute",
    bottom: 12,
    right: 12,
    alignItems: "flex-end",
    maxWidth: 100,
  },
  logoWrapper: {
    borderRadius: 6,
    padding: 6,
  },
  manufacturerLogo: {
    maxWidth: 140,
    maxHeight: 56,
    minWidth: 70,
    minHeight: 35,
    borderRadius: 4,
  },
});
