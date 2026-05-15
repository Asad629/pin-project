import { Feather } from "@expo/vector-icons";
import type { EquipmentType } from "@pin/contracts/entities";
import { useSvg } from "hooks/shared/useFetchSvg";
import React, { useCallback } from "react";
import {
  FlatList,
  StyleSheet,
  Text,
  TouchableOpacity,
  View,
} from "react-native";
import { SvgXml } from "react-native-svg";
import { useThemeColors } from "src/hooks/useThemeColors";
import { PageSheetModal, Spinner } from "../ui";
import Divider from "../ui/Divider";

interface EquipmentTypeSelectorModalProps {
  visible: boolean;
  onClose: () => void;
  onApply: () => void;
  isLoading: boolean;
  isFetchingNextPage?: boolean;
  activeEquipmentType: EquipmentType | null;
  onEquipmentTypePress: (equipmentType: EquipmentType) => void;
  equipmentTypes: EquipmentType[];
  onEndReached?: () => void;
}

const EquipmentTypeIcon = ({
  equipmentType,
}: {
  equipmentType: EquipmentType;
}) => {
  const Colors = useThemeColors();
  const svgData = useSvg(equipmentType?.icon);
  const backgroundColor = equipmentType?.color || Colors.orange.medium;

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

const EquipmentTypeSelectorModal = ({
  visible,
  onClose,
  onApply,
  isLoading,
  isFetchingNextPage = false,
  activeEquipmentType,
  onEquipmentTypePress,
  equipmentTypes,
  onEndReached,
}: EquipmentTypeSelectorModalProps) => {
  const Colors = useThemeColors();
  const hasSelection = activeEquipmentType !== null;

  const renderEquipmentTypeRow = useCallback(
    ({ item: equipmentType }: { item: EquipmentType }) => {
      const isSelected = activeEquipmentType?.id === equipmentType.id;

      return (
        <TouchableOpacity
          style={styles.equipmentTypeRow}
          onPress={() => onEquipmentTypePress(equipmentType)}
        >
          <EquipmentTypeIcon equipmentType={equipmentType} />
          <View style={styles.equipmentTypeContent}>
            <Text style={[styles.equipmentTypeText, { color: Colors.ui.text }]}>
              {equipmentType.name}
            </Text>
            {equipmentType.description && (
              <Text
                style={[
                  styles.equipmentTypeDescription,
                  { color: Colors.ui.textSecondary },
                ]}
              >
                {equipmentType.description}
              </Text>
            )}
          </View>
          <View style={styles.checkContainer}>
            {isSelected && (
              <Feather name="check" size={20} color={Colors.blue.medium} />
            )}
          </View>
        </TouchableOpacity>
      );
    },
    [activeEquipmentType, onEquipmentTypePress],
  );

  const keyExtractor = useCallback((item: EquipmentType) => item.id, []);

  return (
    <PageSheetModal
      visible={visible}
      onClose={onClose}
      onConfirm={hasSelection ? onApply : undefined}
      title="Select Equipment Type"
      showConfirmButton={hasSelection}
    >
      <FlatList
        data={equipmentTypes}
        keyExtractor={keyExtractor}
        renderItem={renderEquipmentTypeRow}
        ItemSeparatorComponent={() => <Divider />}
        showsVerticalScrollIndicator={false}
        contentContainerStyle={styles.listContainer}
        ListEmptyComponent={
          isLoading ? <Spinner size="large" color={Colors.blue.medium} /> : null
        }
        ListFooterComponent={
          isFetchingNextPage ? (
            <Spinner size="large" color={Colors.blue.medium} />
          ) : null
        }
        onEndReached={onEndReached}
        onEndReachedThreshold={0.5}
      />
    </PageSheetModal>
  );
};

const styles = StyleSheet.create({
  listContainer: {
    paddingBottom: 50,
  },
  equipmentTypeRow: {
    paddingVertical: 16,
    paddingHorizontal: 16,
    alignItems: "center",
    gap: 12,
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
  equipmentTypeContent: {
    flex: 1,
  },
  equipmentTypeText: {
    fontSize: 14,
    fontWeight: "500",
  },
  equipmentTypeDescription: {
    fontSize: 12,
    marginTop: 4,
  },
  checkContainer: {
    width: 24,
    height: 24,
    justifyContent: "center",
    alignItems: "center",
  },
});

export default EquipmentTypeSelectorModal;
