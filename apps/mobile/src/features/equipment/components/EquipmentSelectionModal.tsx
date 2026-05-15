import { Feather, Ionicons } from "@expo/vector-icons";
import type { Equipment } from "@pin/contracts/entities";
import * as Haptics from "expo-haptics";
import { useSvg } from "hooks/shared/useFetchSvg";
import React from "react";
import {
  FlatList,
  StyleSheet,
  Text,
  TouchableOpacity,
  View,
} from "react-native";
import { SvgXml } from "react-native-svg";
import Badge from "shared/components/badges/Badge";
import Divider from "shared/components/ui/Divider";
import PageSheetModal from "shared/components/ui/PageSheetModal";
import { useThemeColors } from "src/hooks/useThemeColors";

interface EquipmentSelectionModalProps {
  isVisible: boolean;
  onDismiss: () => void;
  equipment: Equipment[];
  onEquipmentSelect: (equipmentId: string) => void;
}

const EquipmentSelectionModal = ({
  isVisible,
  onDismiss,
  equipment,
  onEquipmentSelect,
}: EquipmentSelectionModalProps) => {
  const Colors = useThemeColors();
  const EquipmentIcon = ({ item }: { item: Equipment }) => {
    const svgData = useSvg(item.equipmentType?.icon);
    const backgroundColor = item.equipmentType?.color || Colors.orange.medium;

    if (svgData) {
      return (
        <View style={[styles.iconContainer, { backgroundColor }]}>
          <SvgXml xml={svgData} width={16} height={16} />
        </View>
      );
    }

    return (
      <View
        style={[
          styles.iconContainer,
          {
            backgroundColor: Colors.orange.light,
            borderColor: Colors.orange.medium,
            borderWidth: 0.5,
          },
        ]}
      >
        <Feather name="tool" size={16} color={Colors.orange.medium} />
      </View>
    );
  };

  const renderEquipmentItem = ({ item }: { item: Equipment }) => (
    <TouchableOpacity
      key={item.id}
      style={styles.equipmentRow}
      onPress={() => {
        Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Light);
        onEquipmentSelect(item.id);
        onDismiss();
      }}
    >
      <EquipmentIcon item={item} />
      <View style={styles.equipmentContent}>
        <Text
          style={[styles.equipmentName, { color: Colors.ui.text }]}
          numberOfLines={1}
        >
          {item.name}
        </Text>
        {item.location?.name && (
          <Text
            style={[
              styles.locationSubtitle,
              { color: Colors.ui.textSecondary },
            ]}
            numberOfLines={1}
          >
            {item.location.name}
          </Text>
        )}
        <View style={styles.detailsRow}>
          {item.equipmentType && (
            <Badge
              text={item.equipmentType.name}
              backgroundColor={Colors.orange.light}
              textColor={Colors.orange.medium}
            />
          )}
          {item.serialNumber && (
            <Text
              style={[styles.serialNumber, { color: Colors.ui.textMuted }]}
              numberOfLines={1}
            >
              SN: {item.serialNumber}
            </Text>
          )}
        </View>
      </View>
      <View style={styles.rightSection}>
        <Ionicons
          name="chevron-forward"
          size={16}
          color={Colors.ui.textSecondary}
        />
      </View>
    </TouchableOpacity>
  );

  return (
    <PageSheetModal
      visible={isVisible}
      onClose={onDismiss}
      title="Select Equipment"
      showConfirmButton={false}
    >
      <View
        style={[
          styles.subtitleContainer,
          { backgroundColor: Colors.orange.light },
        ]}
      >
        <Text style={[styles.subtitle, { color: Colors.ui.text }]}>
          {equipment.length} equipment item{equipment.length !== 1 ? "s" : ""}{" "}
          found at this location
        </Text>
      </View>

      <FlatList
        data={equipment}
        renderItem={renderEquipmentItem}
        keyExtractor={(item) => item.id}
        showsVerticalScrollIndicator={false}
        ItemSeparatorComponent={() => <Divider />}
        contentContainerStyle={styles.listContent}
        style={styles.list}
      />
    </PageSheetModal>
  );
};

const styles = StyleSheet.create({
  subtitleContainer: {
    paddingHorizontal: 20,
    paddingVertical: 12,
  },
  subtitle: {
    fontSize: 13,
    fontWeight: "500",
    textAlign: "center",
  },
  list: {
    flex: 1,
  },
  listContent: {
    paddingBottom: 50,
  },
  equipmentRow: {
    paddingVertical: 14,
    paddingHorizontal: 20,
    alignItems: "center",
    gap: 16,
    flexDirection: "row",
    overflow: "hidden",
  },
  iconContainer: {
    width: 28,
    height: 28,
    borderRadius: 8,
    alignItems: "center",
    justifyContent: "center",
  },
  equipmentContent: {
    flex: 1,
    gap: 2,
  },
  equipmentName: {
    fontSize: 16,
    fontWeight: "500",
    marginBottom: 2,
  },
  locationSubtitle: {
    fontSize: 12,
    marginBottom: 4,
  },
  detailsRow: {
    marginTop: 6,
    flexDirection: "row",
    gap: 8,
    alignItems: "center",
  },
  serialNumber: {
    fontSize: 11,
  },
  rightSection: {
    flexDirection: "row",
    alignItems: "center",
    gap: 8,
  },
});

export default EquipmentSelectionModal;
