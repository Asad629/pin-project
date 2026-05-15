import { Feather } from "@expo/vector-icons";
import type { Equipment } from "@pin/contracts/entities";
import type { EquipmentCondition } from "@pin/contracts/equipment";
import React, { useEffect, useMemo, useState } from "react";
import {
  ActivityIndicator,
  FlatList,
  StyleSheet,
  Text,
  TouchableOpacity,
  View,
} from "react-native";
import { PageSheetModal } from "shared/components/ui";
import {
  ConditionGrid,
  EquipmentCard,
} from "src/features/equipment/components";
import { useThemeColors } from "src/hooks/useThemeColors";

interface LinkEquipmentModalProps {
  visible: boolean;
  equipment: Equipment[];
  isLoading: boolean;
  locationName: string;
  onSelect: (
    equipment: Equipment,
    newCondition: EquipmentCondition | null,
  ) => void;
  onSkip: () => void;
  hideConditionUpdate?: boolean;
  confirmLabel?: string;
}

const LinkEquipmentModal = ({
  visible,
  equipment,
  isLoading,
  locationName,
  onSelect,
  onSkip,
  hideConditionUpdate = false,
  confirmLabel = "Create Pin",
}: LinkEquipmentModalProps) => {
  const Colors = useThemeColors();
  const [selectedId, setSelectedId] = useState<string | null>(null);
  const [selectedCondition, setSelectedCondition] =
    useState<EquipmentCondition>("GOOD");

  const selectedEquipment = useMemo(
    () => equipment.find((item) => item.id === selectedId) ?? null,
    [equipment, selectedId],
  );

  useEffect(() => {
    if (visible) {
      setSelectedId(null);
    }
  }, [visible]);

  useEffect(() => {
    if (selectedEquipment) {
      setSelectedCondition(selectedEquipment.condition);
    }
  }, [selectedEquipment]);

  const hasConditionChanged = selectedEquipment
    ? selectedCondition !== selectedEquipment.condition
    : false;

  const renderItem = ({ item }: { item: Equipment }) => (
    <View
      style={{
        borderColor:
          selectedId === item.id ? Colors.orange.medium : "transparent",
        borderWidth: 2,
        borderRadius: 12,
      }}
    >
      <EquipmentCard
        equipment={item}
        onPress={() =>
          setSelectedId((prev) => (prev === item.id ? null : item.id))
        }
      />
    </View>
  );

  return (
    <PageSheetModal
      visible={visible}
      onClose={onSkip}
      title="Link Equipment"
      showConfirmButton={false}
    >
      <View style={styles.container}>
        <View
          style={[
            styles.promptContainer,
            { backgroundColor: Colors.blue.light },
          ]}
        >
          <Feather name="tool" size={18} color={Colors.blue.medium} />
          <Text style={[styles.promptText, { color: Colors.blue.dark }]}>
            There {equipment.length === 1 ? "is" : "are"}{" "}
            <Text style={styles.promptBold}>{equipment.length}</Text> equipment
            item{equipment.length !== 1 ? "s" : ""} at{" "}
            <Text style={styles.promptBold}>
              {locationName || "this location"}
            </Text>
            . Would you like to link one to this pin?
          </Text>
        </View>

        {isLoading ? (
          <View style={styles.loadingContainer}>
            <ActivityIndicator size="small" color={Colors.blue.medium} />
          </View>
        ) : (
          <FlatList
            data={equipment}
            renderItem={renderItem}
            keyExtractor={(item) => item.id}
            contentContainerStyle={styles.listContent}
            ItemSeparatorComponent={() => <View style={styles.separator} />}
          />
        )}

        {selectedEquipment && !isLoading && !hideConditionUpdate && (
          <View
            style={[
              styles.conditionSection,
              {
                borderTopColor: Colors.ui.separator,
                backgroundColor: Colors.ui.background,
              },
            ]}
          >
            <Text
              style={[styles.sectionLabel, { color: Colors.ui.textSecondary }]}
            >
              Update condition (optional)
            </Text>
            <ConditionGrid
              selectedCondition={selectedCondition}
              onConditionChange={setSelectedCondition}
              currentCondition={selectedEquipment.condition}
            />
          </View>
        )}

        <View
          style={[styles.buttonRow, { borderTopColor: Colors.ui.separator }]}
        >
          <TouchableOpacity
            style={[styles.button, { backgroundColor: Colors.ui.card }]}
            onPress={onSkip}
          >
            <Text
              style={[styles.buttonText, { color: Colors.ui.textSecondary }]}
            >
              Skip
            </Text>
          </TouchableOpacity>
          <TouchableOpacity
            style={[
              styles.button,
              styles.confirmButton,
              {
                backgroundColor: selectedId
                  ? Colors.blue.medium
                  : Colors.ui.separator,
              },
            ]}
            onPress={() => {
              if (selectedEquipment) {
                onSelect(
                  selectedEquipment,
                  hasConditionChanged ? selectedCondition : null,
                );
              }
            }}
            disabled={!selectedId}
          >
            <Text
              style={[
                styles.buttonText,
                { color: selectedId ? "#fff" : Colors.ui.textMuted },
              ]}
            >
              {!hideConditionUpdate && hasConditionChanged
                ? `Update & ${confirmLabel}`
                : `Link & ${confirmLabel}`}
            </Text>
          </TouchableOpacity>
        </View>
      </View>
    </PageSheetModal>
  );
};

export default LinkEquipmentModal;

const styles = StyleSheet.create({
  container: {
    flex: 1,
  },
  promptContainer: {
    flexDirection: "row",
    alignItems: "center",
    gap: 8,
    paddingHorizontal: 14,
    paddingVertical: 10,
    marginHorizontal: 16,
    marginTop: 10,
    marginBottom: 6,
    borderRadius: 8,
  },
  promptText: {
    flex: 1,
    fontSize: 13,
    lineHeight: 18,
  },
  promptBold: {
    fontWeight: "600",
  },
  loadingContainer: {
    flex: 1,
    justifyContent: "center",
    alignItems: "center",
  },
  listContent: {
    paddingHorizontal: 16,
    paddingBottom: 16,
  },
  separator: {
    height: 10,
  },
  conditionSection: {
    gap: 10,
    paddingHorizontal: 16,
    paddingVertical: 16,
    borderTopWidth: StyleSheet.hairlineWidth,
  },
  sectionLabel: {
    fontSize: 14,
    fontWeight: "600",
  },
  buttonRow: {
    flexDirection: "row",
    gap: 12,
    paddingHorizontal: 16,
    paddingVertical: 12,
    borderTopWidth: StyleSheet.hairlineWidth,
  },
  button: {
    flex: 1,
    alignItems: "center",
    paddingVertical: 14,
    borderRadius: 10,
  },
  confirmButton: {
    borderRadius: 10,
  },
  buttonText: {
    fontSize: 15,
    fontWeight: "600",
  },
});
