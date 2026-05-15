import { Feather } from "@expo/vector-icons";
import React, { useCallback } from "react";
import { FlatList, StyleSheet, Text, TouchableOpacity } from "react-native";
import PageSheetModal from "shared/components/ui/PageSheetModal";
import { useThemeColors } from "src/hooks/useThemeColors";

interface BuildingOption {
  value: string;
  label: string;
}

interface BuildingSelectorModalProps {
  visible: boolean;
  onClose: () => void;
  onSelect: (building: string) => void;
  selectedBuilding: string;
  buildings: string[];
}

const BuildingSelectorModal = ({
  visible,
  onClose,
  onSelect,
  selectedBuilding,
  buildings,
}: BuildingSelectorModalProps) => {
  const Colors = useThemeColors();

  const options: BuildingOption[] = buildings.map((b) => ({
    value: b,
    label: b,
  }));

  const renderBuildingRow = useCallback(
    ({ item }: { item: BuildingOption }) => {
      const isSelected = selectedBuilding === item.value;

      return (
        <TouchableOpacity
          style={[styles.buildingRow, { borderBottomColor: Colors.ui.border }]}
          onPress={() => {
            onSelect(item.value);
            onClose();
          }}
        >
          <Text style={styles.buildingText}>{item.label}</Text>
          {isSelected && (
            <Feather name="check" size={20} color={Colors.blue.medium} />
          )}
        </TouchableOpacity>
      );
    },
    [selectedBuilding, onSelect, onClose],
  );

  const keyExtractor = useCallback((item: BuildingOption) => item.value, []);

  return (
    <PageSheetModal
      visible={visible}
      onClose={onClose}
      title="Select Building"
      showConfirmButton={false}
    >
      <FlatList
        data={options}
        keyExtractor={keyExtractor}
        renderItem={renderBuildingRow}
        showsVerticalScrollIndicator={false}
        contentContainerStyle={styles.listContainer}
      />
    </PageSheetModal>
  );
};

const styles = StyleSheet.create({
  listContainer: {
    paddingBottom: 50,
  },
  buildingRow: {
    paddingVertical: 16,
    paddingHorizontal: 20,
    alignItems: "center",
    flexDirection: "row",
    justifyContent: "space-between",
    borderBottomWidth: 0.5,
  },
  buildingText: {
    fontSize: 16,
  },
});

export default BuildingSelectorModal;
