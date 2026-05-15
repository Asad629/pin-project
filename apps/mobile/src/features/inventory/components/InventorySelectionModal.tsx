import { Feather, Ionicons } from "@expo/vector-icons";
import type { Inventory } from "@pin/contracts/entities";
import * as Haptics from "expo-haptics";
import React from "react";
import {
  FlatList,
  StyleSheet,
  Text,
  TouchableOpacity,
  View,
} from "react-native";
import Divider from "shared/components/ui/Divider";
import PageSheetModal from "shared/components/ui/PageSheetModal";
import { useThemeColors } from "src/hooks/useThemeColors";

interface InventorySelectionModalProps {
  isVisible: boolean;
  onDismiss: () => void;
  inventory: Inventory[];
  onInventorySelect: (inventoryId: string) => void;
}

const InventorySelectionModal = ({
  isVisible,
  onDismiss,
  inventory,
  onInventorySelect,
}: InventorySelectionModalProps) => {
  const colors = useThemeColors();

  const InventoryIcon = () => {
    return (
      <View
        style={[
          styles.iconContainer,
          {
            backgroundColor: colors.green.light,
            borderColor: colors.green.medium,
            borderWidth: 0.5,
          },
        ]}
      >
        <Feather name="box" size={16} color={colors.green.medium} />
      </View>
    );
  };

  const renderInventoryItem = ({ item }: { item: Inventory }) => (
    <TouchableOpacity
      key={item.id}
      style={styles.row}
      onPress={() => {
        Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Light);
        onInventorySelect(item.id);
        onDismiss();
      }}
    >
      <InventoryIcon />
      <View style={styles.content}>
        <Text
          style={[styles.name, { color: colors.ui.text }]}
          numberOfLines={1}
        >
          {item.name}
        </Text>
        {item.location?.name && (
          <Text
            style={[
              styles.locationSubtitle,
              { color: colors.ui.textSecondary },
            ]}
            numberOfLines={1}
          >
            {item.location.name}
          </Text>
        )}
        <View style={styles.detailsRow}>
          {item.category && (
            <Text
              style={[styles.detail, { color: colors.ui.textMuted }]}
              numberOfLines={1}
            >
              Category: {item.category.name}
            </Text>
          )}
          {item.internalId && (
            <Text
              style={[styles.detail, { color: colors.ui.textMuted }]}
              numberOfLines={1}
            >
              Internal ID: {item.internalId}
            </Text>
          )}
        </View>
      </View>
      <View style={styles.rightSection}>
        <Ionicons
          name="chevron-forward"
          size={16}
          color={colors.ui.textSecondary}
        />
      </View>
    </TouchableOpacity>
  );

  return (
    <PageSheetModal
      visible={isVisible}
      onClose={onDismiss}
      title="Select Inventory"
      showConfirmButton={false}
    >
      <View
        style={[
          styles.subtitleContainer,
          { backgroundColor: colors.green.light },
        ]}
      >
        <Text style={[styles.subtitle, { color: colors.ui.text }]}>
          {inventory.length} inventory item{inventory.length !== 1 ? "s" : ""}{" "}
          found at this location
        </Text>
      </View>

      <FlatList
        data={inventory}
        renderItem={renderInventoryItem}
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
  iconContainer: {
    width: 28,
    height: 28,
    borderRadius: 8,
    alignItems: "center",
    justifyContent: "center",
  },
  name: {
    fontSize: 16,
    fontWeight: "500",
    marginBottom: 2,
  },
  locationSubtitle: {
    fontSize: 12,
    marginBottom: 4,
  },
  detail: {
    fontSize: 11,
  },
  list: {
    flex: 1,
  },
  listContent: {
    paddingBottom: 50,
  },
  row: {
    paddingVertical: 14,
    paddingHorizontal: 20,
    alignItems: "center",
    gap: 16,
    flexDirection: "row",
    overflow: "hidden",
  },
  content: {
    flex: 1,
    gap: 2,
  },
  detailsRow: {
    marginTop: 6,
    flexDirection: "row",
    gap: 8,
    alignItems: "center",
  },
  rightSection: {
    flexDirection: "row",
    alignItems: "center",
    gap: 8,
  },
});

export default InventorySelectionModal;
