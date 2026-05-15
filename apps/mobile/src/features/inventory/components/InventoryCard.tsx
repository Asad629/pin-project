import { Feather } from "@expo/vector-icons";
import type { Equipment, Inventory } from "@pin/contracts/entities";
import { Image } from "expo-image";
import { useSvg } from "hooks/shared/useFetchSvg";
import React, { memo } from "react";
import { Pressable, StyleSheet, Text, View } from "react-native";
import { SvgXml } from "react-native-svg";
import { Badge } from "shared/components";
import { DepartmentIcon } from "shared/components/Departments";
import { useThemeColors } from "src/hooks/useThemeColors";
import { useLevels } from "src/stores/tenantStore";
import { formatLocationWithLevel } from "src/utils/levels";

const DepartmentRow = memo(({ department }: { department: any }) => {
  const Colors = useThemeColors();
  if (!department) return null;
  return (
    <View style={styles.infoRow}>
      <DepartmentIcon
        department={department}
        containerSize={24}
        size={12}
        containerStyle={{ borderRadius: 8 }}
      />
      <Text
        style={[styles.infoText, { color: Colors.ui.textSecondary }]}
        numberOfLines={1}
        ellipsizeMode="tail"
      >
        {department.name}
      </Text>
    </View>
  );
});

const CategoryRow = memo(({ category }: { category: any }) => {
  const Colors = useThemeColors();
  const svgData = useSvg(category?.icon);
  const backgroundColor = category?.color || Colors.blue.medium;

  if (!category) return null;

  const renderIcon = () => {
    if (svgData) {
      return <SvgXml xml={svgData} width={12} height={12} />;
    }
    return <Feather name="layers" color={Colors.blue.medium} size={12} />;
  };

  return (
    <View style={styles.infoRow}>
      <View
        style={[
          styles.iconContainer,
          {
            backgroundColor: svgData ? backgroundColor : Colors.iconBg.blue,
            borderColor: svgData ? undefined : Colors.blue.medium,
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
        {category.name}
      </Text>
    </View>
  );
});

const EquipmentRow = memo(({ equipment }: { equipment: Equipment }) => {
  const Colors = useThemeColors();
  if (!equipment) return null;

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
        {equipment.name}
      </Text>
    </View>
  );
});

interface InventoryCardProps {
  item: Inventory & { department?: any };
  onPress: () => void;
  onClear?: () => void;
  sectionTitle?: string;
  subtitle?: string;
}

const InventoryCard = memo(
  ({ item, onPress, onClear, sectionTitle, subtitle }: InventoryCardProps) => {
    const Colors = useThemeColors();
    const levels = useLevels();

    const isLowStock = (item.quantityOnHand ?? 0) < (item.minThreshold ?? 0);
    const isOutOfStock = (item.quantityOnHand ?? 0) === 0;
    const isOverstocked =
      (item.maxQuantityOnHand ?? 0) > 0 &&
      (item.quantityOnHand ?? 0) > (item.maxQuantityOnHand ?? 0);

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
            <Text
              style={[styles.titleLabel, { color: Colors.ui.textSecondary }]}
            >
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
              {item.name}
            </Text>
            {(item.location?.name || item.levelId) && (
              <Text
                style={[
                  styles.locationSubtitle,
                  { color: Colors.ui.textSecondary },
                ]}
                numberOfLines={1}
              >
                {formatLocationWithLevel(
                  item.location?.name,
                  item.levelId,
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

        {item.category && !item.equipment && (
          <CategoryRow category={item.category} />
        )}
        {item.equipment && <EquipmentRow equipment={item.equipment} />}
        <DepartmentRow department={item.department} />

        <View style={styles.tagsContainer}>
          <Badge
            text={`${item.quantityOnHand ?? 0} on hand`}
            backgroundColor={
              isLowStock || isOutOfStock
                ? Colors.iconBg.red
                : Colors.iconBg.green
            }
            textColor={
              isLowStock || isOutOfStock
                ? Colors.red.medium
                : Colors.green.medium
            }
            icon={
              <Feather
                name="package"
                size={12}
                color={
                  isLowStock || isOutOfStock
                    ? Colors.red.medium
                    : Colors.green.medium
                }
              />
            }
          />
          {isLowStock && !isOutOfStock && (
            <Badge
              text="Low Stock"
              backgroundColor={Colors.red.medium}
              textColor="white"
            />
          )}
          {isOutOfStock && (
            <Badge
              text="Out of Stock"
              backgroundColor={Colors.red.medium}
              textColor="white"
            />
          )}
          {isOverstocked && (
            <Badge
              text="Overstocked"
              backgroundColor={Colors.blue.medium}
              textColor="white"
            />
          )}
        </View>

        {item.supplier?.logo && (
          <View style={styles.supplierLogoContainer}>
            <View style={styles.logoWrapper}>
              <Image
                source={{ uri: item.supplier.logo }}
                style={styles.supplierLogo}
                contentFit="contain"
              />
            </View>
          </View>
        )}
      </Pressable>
    );
  },
);

export default InventoryCard;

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
  tagsContainer: {
    flexDirection: "row",
    flexWrap: "wrap",
    alignItems: "center",
    gap: 6,
    marginTop: 4,
  },
  supplierLogoContainer: {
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
  supplierLogo: {
    maxWidth: 140,
    maxHeight: 56,
    minWidth: 70,
    minHeight: 35,
    borderRadius: 4,
  },
});
