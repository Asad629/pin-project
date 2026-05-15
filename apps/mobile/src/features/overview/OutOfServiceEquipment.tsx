import { Feather } from "@expo/vector-icons";
import type { Equipment } from "@pin/contracts/entities";
import { Link, useRouter } from "expo-router";
import { useOutOfServiceEquipment } from "hooks/equipment";
import {
  FlatList,
  StyleSheet,
  Text,
  TouchableOpacity,
  View,
} from "react-native";
import { DepartmentIcon } from "shared/components/Departments";
import { useIsDarkMode, useThemeColors } from "src/hooks/useThemeColors";
import { mixpanel } from "src/mixpanel";
import { useEquipmentFiltersStore } from "src/stores/equipmentFiltersStore";
import { useLevels } from "src/stores/tenantStore";
import { formatLocationWithLevel } from "src/utils/levels";
import { useHasPermission } from "../../stores/userProfileStore";

interface EquipmentItemProps {
  equipment: Equipment;
}

const EquipmentItem = ({ equipment }: EquipmentItemProps) => {
  const Colors = useThemeColors();
  const levels = useLevels();

  return (
    <Link href={`/equipment/${equipment.id}`} asChild>
      <TouchableOpacity
        style={styles.containerItem}
        onPress={() => mixpanel.track("Out of Service Equipment Clicked")}
      >
        <View style={styles.itemLeft}>
          <View
            style={[styles.toolIcon, { backgroundColor: Colors.iconBg.orange }]}
          >
            <Feather name="tool" size={18} color={Colors.orange.medium} />
          </View>
          <View style={styles.itemContent}>
            <Text
              style={[styles.itemTitle, { color: Colors.ui.text }]}
              numberOfLines={1}
              ellipsizeMode="tail"
            >
              {equipment.name}
            </Text>
            {(equipment.location?.name || equipment.levelId) && (
              <Text
                style={[styles.location, { color: Colors.ui.textSecondary }]}
                numberOfLines={1}
                ellipsizeMode="tail"
              >
                {formatLocationWithLevel(
                  equipment.location?.name,
                  equipment.levelId,
                  levels,
                )}
              </Text>
            )}
            {equipment.departments && equipment.departments.length > 0 && (
              <View style={styles.departmentsRow}>
                {equipment.departments.map((dept) => (
                  <View key={dept.id} style={styles.deptChip}>
                    <DepartmentIcon
                      department={dept}
                      containerSize={14}
                      size={7}
                    />
                    <Text
                      style={[
                        styles.deptText,
                        { color: Colors.ui.textSecondary },
                      ]}
                      numberOfLines={1}
                    >
                      {dept.name}
                    </Text>
                  </View>
                ))}
              </View>
            )}
            <View
              style={[
                styles.conditionChip,
                { backgroundColor: Colors.iconBg.red },
              ]}
            >
              <Text
                style={[styles.conditionText, { color: Colors.red.medium }]}
              >
                Out of Service
              </Text>
            </View>
          </View>
        </View>
      </TouchableOpacity>
    </Link>
  );
};

const OutOfServiceEquipment = () => {
  const Colors = useThemeColors();
  const isDark = useIsDarkMode();
  const router = useRouter();
  const canReadEquipment = useHasPermission("equipment.read");
  const { equipment, outOfServiceCount } = useOutOfServiceEquipment();

  if (!canReadEquipment) return null;

  const hasMore = outOfServiceCount > equipment.length;

  const handleShowMore = () => {
    mixpanel.track("Out of Service Show More Clicked", {
      totalCount: outOfServiceCount,
    });
    useEquipmentFiltersStore.setState({
      activeConditionFilter: "OUT_OF_SERVICE",
    });
    router.push("/(protected)/(tabs)/more/equipment");
  };

  return (
    <View style={styles.container}>
      <View style={styles.headerRow}>
        <Text style={[styles.title, { color: Colors.ui.text }]}>
          Equipment Offline
        </Text>
        {outOfServiceCount > 0 && (
          <View
            style={[styles.countBadge, { backgroundColor: Colors.red.medium }]}
          >
            <Text style={styles.countBadgeText}>{outOfServiceCount}</Text>
          </View>
        )}
      </View>
      <View style={[styles.card, { backgroundColor: Colors.ui.card }]}>
        {equipment.length === 0 ? (
          <Text style={[styles.emptyText, { color: Colors.ui.textSecondary }]}>
            All equipment operational
          </Text>
        ) : (
          <FlatList
            data={equipment}
            renderItem={({ item }) => <EquipmentItem equipment={item} />}
            keyExtractor={(item) => item.id}
            ItemSeparatorComponent={() => (
              <View
                style={[
                  styles.separator,
                  {
                    backgroundColor: isDark
                      ? Colors.ui.border
                      : Colors.gray.dividerLight,
                  },
                ]}
              />
            )}
            scrollEnabled={false}
          />
        )}
      </View>
      {hasMore && (
        <TouchableOpacity
          style={[styles.seeAllButton, { backgroundColor: Colors.ui.card }]}
          onPress={handleShowMore}
        >
          <Text style={[styles.seeAllText, { color: Colors.ui.text }]}>
            See all
          </Text>
          <Feather name="chevron-right" size={18} color={Colors.ui.text} />
        </TouchableOpacity>
      )}
    </View>
  );
};

export default OutOfServiceEquipment;

const styles = StyleSheet.create({
  container: {
    marginTop: 16,
  },
  headerRow: {
    flexDirection: "row",
    alignItems: "center",
    gap: 8,
    marginBottom: 12,
  },
  title: {
    fontSize: 18,
    fontWeight: "700",
  },
  countBadge: {
    borderRadius: 4,
    paddingHorizontal: 10,
    paddingVertical: 3,
  },
  countBadgeText: {
    fontSize: 16,
    fontWeight: "700",
    color: "white",
  },
  card: {
    borderRadius: 12,
    paddingHorizontal: 16,
  },
  containerItem: {
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "space-between",
    paddingVertical: 16,
    gap: 10,
  },
  itemLeft: {
    flex: 1,
    flexDirection: "row",
    alignItems: "center",
    minWidth: 0,
  },
  itemContent: {
    flex: 1,
    marginLeft: 12,
    minWidth: 0,
  },
  itemTitle: {
    fontSize: 14,
    fontWeight: "500",
    flexShrink: 1,
  },
  location: {
    fontSize: 12,
    marginTop: 2,
  },
  conditionChip: {
    alignSelf: "flex-start",
    borderRadius: 6,
    marginTop: 4,
    paddingHorizontal: 6,
    paddingVertical: 2,
  },
  conditionText: {
    fontSize: 11,
    fontWeight: "600",
  },
  emptyText: {
    textAlign: "center",
    fontSize: 14,
    paddingVertical: 12,
  },
  seeAllButton: {
    flexDirection: "row",
    alignItems: "center",
    alignSelf: "flex-end",
    paddingLeft: 16,
    paddingRight: 12,
    paddingVertical: 10,
    borderRadius: 10,
    marginTop: 12,
    gap: 4,
  },
  seeAllText: {
    fontSize: 14,
    fontWeight: "500",
  },
  separator: {
    height: 1,
  },
  toolIcon: {
    width: 36,
    height: 36,
    borderRadius: 10,
    justifyContent: "center",
    alignItems: "center",
  },
  departmentsRow: {
    flexDirection: "row",
    flexWrap: "wrap",
    gap: 8,
    marginTop: 4,
  },
  deptChip: {
    flexDirection: "row",
    alignItems: "center",
    gap: 4,
  },
  deptText: {
    fontSize: 11,
    fontWeight: "500",
    maxWidth: 110,
  },
});
